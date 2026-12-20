/**
 * Real OAuth 2.0 / OIDC helpers for LIFORA (Google, Microsoft, Apple).
 * No dummy logins, no fake tokens, and no hardcoded credentials.
 *
 * Configure client IDs via Vite env vars in `.env`:
 *   VITE_GOOGLE_CLIENT_ID
 *   VITE_MICROSOFT_CLIENT_ID
 *   VITE_MICROSOFT_TENANT_ID (optional, defaults to "common")
 *   VITE_APPLE_CLIENT_ID
 *   VITE_API_BASE_URL (optional backend endpoint for server-side code exchange)
 */

const STORAGE_KEYS = {
  state: 'lifora_oauth_state',
  provider: 'lifora_oauth_provider',
  verifier: 'lifora_oauth_pkce_verifier',
  nonce: 'lifora_oauth_nonce',
};

export function getRedirectUri() {
  return `${window.location.origin}/auth/callback`;
}

export function getOAuthConfig() {
  const env = import.meta.env || {};
  return {
    google: {
      id: 'google',
      name: 'Google',
      clientId: (env.VITE_GOOGLE_CLIENT_ID || '').trim(),
      authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenUrl: 'https://oauth2.googleapis.com/token',
      scopes: 'openid email profile',
      responseMode: 'query',
      usesPkce: true,
    },
    microsoft: {
      id: 'microsoft',
      name: 'Microsoft',
      clientId: (env.VITE_MICROSOFT_CLIENT_ID || '').trim(),
      tenantId: (env.VITE_MICROSOFT_TENANT_ID || 'common').trim() || 'common',
      authUrl: `https://login.microsoftonline.com/${encodeURIComponent((env.VITE_MICROSOFT_TENANT_ID || 'common').trim() || 'common')}/oauth2/v2.0/authorize`,
      tokenUrl: `https://login.microsoftonline.com/${encodeURIComponent((env.VITE_MICROSOFT_TENANT_ID || 'common').trim() || 'common')}/oauth2/v2.0/token`,
      scopes: 'openid email profile User.Read',
      responseMode: 'query',
      usesPkce: true,
    },
    apple: {
      id: 'apple',
      name: 'Apple',
      clientId: (env.VITE_APPLE_CLIENT_ID || '').trim(),
      authUrl: 'https://appleid.apple.com/auth/authorize',
      tokenUrl: null, // Apple requires server-side token exchange with a signed client_secret JWT
      scopes: 'name email',
      responseMode: 'fragment',
      usesPkce: false,
    },
    apiBaseUrl: (env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, ''),
  };
}

function base64UrlEncode(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function randomToken(byteLength = 32) {
  const bytes = new Uint8Array(byteLength);
  window.crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

async function createPkceChallenge(verifier) {
  const encoded = new TextEncoder().encode(verifier);
  const digest = await window.crypto.subtle.digest('SHA-256', encoded);
  return base64UrlEncode(new Uint8Array(digest));
}

export function clearOAuthSession() {
  Object.values(STORAGE_KEYS).forEach((k) => {
    try {
      sessionStorage.removeItem(k);
    } catch (_) {}
  });
}

function decodeJwtPayload(jwt) {
  const parts = String(jwt || '').split('.');
  if (parts.length < 2) return null;
  const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  try {
    return JSON.parse(atob(padded));
  } catch (_) {
    return null;
  }
}

/**
 * Initiates a real OAuth redirect to Google, Microsoft, or Apple.
 * Throws a descriptive Error if the provider is not configured.
 */
export async function startOAuthLogin(providerId) {
  const config = getOAuthConfig();
  const provider = config[providerId];
  if (!provider) {
    throw new Error(`Unsupported authentication provider: ${providerId}`);
  }
  if (!provider.clientId) {
    throw new Error(
      `${provider.name} OAuth is not configured yet. Please set VITE_${provider.id.toUpperCase()}_CLIENT_ID in your .env file and register the redirect URI: ${getRedirectUri()}`
    );
  }
  if (!window.crypto?.subtle) {
    throw new Error('Secure Web Crypto API is required for OAuth sign-in. Open this page over HTTPS or localhost.');
  }

  const state = randomToken(24);
  const nonce = randomToken(24);
  const redirectUri = getRedirectUri();

  sessionStorage.setItem(STORAGE_KEYS.state, state);
  sessionStorage.setItem(STORAGE_KEYS.provider, provider.id);
  sessionStorage.setItem(STORAGE_KEYS.nonce, nonce);

  const params = new URLSearchParams({
    client_id: provider.clientId,
    redirect_uri: redirectUri,
    scope: provider.scopes,
    state,
    nonce,
  });

  if (provider.id === 'apple') {
    params.set('response_type', 'code id_token');
    params.set('response_mode', 'fragment');
  } else {
    params.set('response_type', 'code');
    if (provider.id === 'google') {
      params.set('prompt', 'select_account');
      params.set('access_type', 'online');
    } else if (provider.id === 'microsoft') {
      params.set('prompt', 'select_account');
      params.set('response_mode', 'query');
    }
  }

  if (provider.usesPkce) {
    const verifier = randomToken(48);
    const challenge = await createPkceChallenge(verifier);
    sessionStorage.setItem(STORAGE_KEYS.verifier, verifier);
    params.set('code_challenge', challenge);
    params.set('code_challenge_method', 'S256');
  } else {
    sessionStorage.removeItem(STORAGE_KEYS.verifier);
  }

  window.location.assign(`${provider.authUrl}?${params.toString()}`);
}

/**
 * Handles the OAuth callback URL on `/auth/callback`.
 * Returns `{ provider, user, accessToken, idToken }` on success, or throws on failure.
 */
export async function handleOAuthCallback() {
  const searchParams = new URLSearchParams(window.location.search);
  const hashString = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = new URLSearchParams(hashString);

  const error = searchParams.get('error') || hashParams.get('error');
  const errorDescription =
    searchParams.get('error_description') || hashParams.get('error_description');

  if (error) {
    clearOAuthSession();
    throw new Error(errorDescription || `Authentication failed (${error}).`);
  }

  const returnedState = searchParams.get('state') || hashParams.get('state');
  const expectedState = sessionStorage.getItem(STORAGE_KEYS.state);
  const providerId = sessionStorage.getItem(STORAGE_KEYS.provider);
  const verifier = sessionStorage.getItem(STORAGE_KEYS.verifier);
  const expectedNonce = sessionStorage.getItem(STORAGE_KEYS.nonce);

  if (!returnedState || !expectedState || returnedState !== expectedState || !providerId) {
    clearOAuthSession();
    throw new Error('Invalid or expired OAuth state. Please try signing in again.');
  }

  const code = searchParams.get('code') || hashParams.get('code');
  const idTokenFromHash = hashParams.get('id_token');
  const config = getOAuthConfig();
  const provider = config[providerId];
  const redirectUri = getRedirectUri();

  if (!provider) {
    clearOAuthSession();
    throw new Error('Unknown OAuth provider in callback session.');
  }

  // Prefer backend token exchange whenever VITE_API_BASE_URL is configured
  if (config.apiBaseUrl && code) {
    const res = await fetch(`${config.apiBaseUrl}/api/auth/oauth/${provider.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        code,
        redirectUri,
        codeVerifier: verifier || undefined,
        idToken: idTokenFromHash || undefined,
      }),
    });

    let payload = null;
    try {
      payload = await res.json();
    } catch (_) {}

    if (!res.ok) {
      clearOAuthSession();
      throw new Error(
        payload?.error?.message ||
          payload?.message ||
          `${provider.name} authentication failed on the server (HTTP ${res.status}).`
      );
    }

    clearOAuthSession();
    const data = payload?.data || payload;
    return {
      provider: provider.id,
      user: data.user,
      accessToken: data.accessToken || data.token || null,
      idToken: data.idToken || idTokenFromHash || null,
    };
  }

  // Direct PKCE flow for Microsoft SPA (supports browser token exchange) or Google when backend is not configured
  if (provider.id === 'microsoft' && code && verifier) {
    const tokenBody = new URLSearchParams({
      client_id: provider.clientId,
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
      scope: provider.scopes,
    });

    const tokenRes = await fetch(provider.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: tokenBody.toString(),
    });
    const tokenData = await tokenRes.json().catch(() => ({}));

    if (!tokenRes.ok) {
      clearOAuthSession();
      throw new Error(
        tokenData.error_description ||
          tokenData.error ||
          `Microsoft token exchange failed (HTTP ${tokenRes.status}).`
      );
    }

    const claims = decodeJwtPayload(tokenData.id_token);
    if (expectedNonce && claims?.nonce && claims.nonce !== expectedNonce) {
      clearOAuthSession();
      throw new Error('Microsoft ID token nonce mismatch. Please try signing in again.');
    }

    clearOAuthSession();
    return {
      provider: 'microsoft',
      user: {
        id: claims?.oid || claims?.sub || `ms-${Date.now()}`,
        name: claims?.name || claims?.preferred_username || 'Microsoft User',
        email: claims?.email || claims?.preferred_username || '',
        role: 'student',
        provider: 'microsoft',
      },
      accessToken: tokenData.access_token || null,
      idToken: tokenData.id_token || null,
    };
  }

  // Apple returns id_token in the fragment; verify nonce and extract claims
  if (provider.id === 'apple' && idTokenFromHash) {
    const claims = decodeJwtPayload(idTokenFromHash);
    if (!claims?.sub) {
      clearOAuthSession();
      throw new Error('Apple returned an invalid ID token.');
    }
    if (expectedNonce && claims.nonce && claims.nonce !== expectedNonce) {
      clearOAuthSession();
      throw new Error('Apple ID token nonce mismatch. Please try signing in again.');
    }

    clearOAuthSession();
    return {
      provider: 'apple',
      user: {
        id: claims.sub,
        name: claims.email ? claims.email.split('@')[0] : 'Apple User',
        email: claims.email || '',
        role: 'student',
        provider: 'apple',
      },
      accessToken: null,
      idToken: idTokenFromHash,
    };
  }

  // Google requires a backend client_secret for the authorization code exchange
  if (provider.id === 'google' && code) {
    clearOAuthSession();
    throw new Error(
      'Google authorization succeeded, but completing sign-in requires a backend token exchange endpoint. Set VITE_API_BASE_URL to your backend handling POST /api/auth/oauth/google.'
    );
  }

  clearOAuthSession();
  throw new Error(`No authorization code or ID token was returned by ${provider.name}.`);
}
