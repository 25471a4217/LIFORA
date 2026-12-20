import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';

const ALL_COMMUNITIES = [
  {
    id: 'ai-engineers',
    name: 'AI & ML Builders',
    category: 'AI & Data',
    accent: '#4C6652',
    initials: 'AI',
    tags: ['ai', 'machine learning', 'prompt', 'llm', 'rag', 'generative', 'data'],
    desc: 'Hands-on model building, prompt engineering, and weekly paper reviews.',
    purpose: 'Help learners move from AI theory to working portfolios through guided builds and peer feedback.',
    rules: [
      'Share reproducible prompts, notebooks, or clear context when asking for help.',
      'Respect beginners and provide constructive technical feedback.',
      'No spam, self-promotion, or uncredited content.',
    ],
    admin: { name: 'Ananya Rao', role: 'Admin', title: 'Community Lead · AI Systems' },
    members: [
      { name: 'Ananya Rao', role: 'Admin' },
      { name: 'Rohan Mehta', role: 'Moderator' },
      { name: 'Priya Nair', role: 'Member' },
      { name: 'Kabir Verma', role: 'Member' },
    ],
    posts: [
      { id: 'p1', author: 'Ananya Rao', role: 'Admin', time: 'Today', text: 'Welcome! Drop the AI project or prompt workflow you are practicing this week.' },
      { id: 'p2', author: 'Rohan Mehta', role: 'Moderator', time: 'Yesterday', text: 'Tip: Evaluate prompts with structured JSON schemas before adding RAG.' },
    ],
    activities: [
      'Weekly Prompt Review Session · Saturdays 6:00 PM',
      'Model Evaluation Clinic · Wednesdays 7:30 PM',
    ],
  },
  {
    id: 'fullstack-devs',
    name: 'Full Stack Studio',
    category: 'Engineering',
    accent: '#3B5B6E',
    initials: 'FS',
    tags: ['full stack', 'web', 'frontend', 'react', 'backend', 'api', 'javascript', 'node'],
    desc: 'Ship full-stack web apps, review pull requests, and share clean architecture habits.',
    purpose: 'Build real-world frontend and backend applications collaboratively with clear coding standards.',
    rules: [
      'Include minimal reproduction steps when posting bugs.',
      'Keep code reviews kind, specific, and actionable.',
      'Share finished milestones to inspire the cohort.',
    ],
    admin: { name: 'Vikram Sen', role: 'Admin', title: 'Lead Architect' },
    members: [
      { name: 'Vikram Sen', role: 'Admin' },
      { name: 'Neha Kapoor', role: 'Moderator' },
      { name: 'Arjun Das', role: 'Member' },
    ],
    posts: [
      { id: 'p3', author: 'Vikram Sen', role: 'Admin', time: 'Today', text: 'API Design thread is open — share your REST or GraphQL endpoint questions.' },
    ],
    activities: [
      'PR & Architecture Review · Thursdays 8:00 PM',
      'Frontend Accessibility Check · Sundays 11:00 AM',
    ],
  },
  {
    id: 'dsa-prep',
    name: 'DSA & Placement Prep',
    category: 'Career & DSA',
    accent: '#7A5B3E',
    initials: 'DS',
    tags: ['dsa', 'algorithm', 'coding', 'interview', 'career', 'placement', 'java', 'python'],
    desc: 'Daily problem solving, mock interviews, and structured placement study sprints.',
    purpose: 'Strengthen algorithmic thinking and interview confidence through consistent peer practice.',
    rules: [
      'Explain your approach before sharing full solutions.',
      'Post one daily learning takeaway after practice.',
      'Stay supportive during mock interview rounds.',
    ],
    admin: { name: 'Siddharth Iyer', role: 'Admin', title: 'Placement Mentor' },
    members: [
      { name: 'Siddharth Iyer', role: 'Admin' },
      { name: 'Meera Kulkarni', role: 'Moderator' },
      { name: 'Dev Patel', role: 'Member' },
      { name: 'Tanvi Joshi', role: 'Member' },
    ],
    posts: [
      { id: 'p4', author: 'Siddharth Iyer', role: 'Admin', time: 'Today', text: 'Focus topic: Sliding Window and Two Pointers. Share one pattern you learned.' },
    ],
    activities: [
      'Timed Problem Sprint · Daily 7:00 PM',
      'Peer Mock Interviews · Sundays 4:00 PM',
    ],
  },
  {
    id: 'cloud-devops',
    name: 'Cloud & DevOps Circle',
    category: 'Cloud & Security',
    accent: '#4F5D75',
    initials: 'CD',
    tags: ['cloud', 'devops', 'docker', 'kubernetes', 'aws', 'backend', 'security', 'cyber'],
    desc: 'CI/CD pipelines, container labs, security hardening, and deployment checklists.',
    purpose: 'Master reliable deployments, observability, and practical cloud security workflows.',
    rules: [
      'Never post real API keys, tokens, or credentials.',
      'Document OS and runtime versions when troubleshooting.',
      'Keep security discussions strictly ethical and defensive.',
    ],
    admin: { name: 'Karan Malhotra', role: 'Admin', title: 'DevOps Lead' },
    members: [
      { name: 'Karan Malhotra', role: 'Admin' },
      { name: 'Aisha Khan', role: 'Moderator' },
      { name: 'Nikhil Jain', role: 'Member' },
    ],
    posts: [
      { id: 'p5', author: 'Karan Malhotra', role: 'Admin', time: 'Yesterday', text: 'Checklist reminder: always set health checks and resource limits on containers.' },
    ],
    activities: [
      'Docker & CI/CD Lab · Fridays 6:30 PM',
      'Security Hardening Roundtable · Tuesdays 8:00 PM',
    ],
  },
  {
    id: 'design-ux',
    name: 'Design & Product Craft',
    category: 'Design',
    accent: '#7C5866',
    initials: 'UX',
    tags: ['design', 'ui', 'ux', 'product', 'creative', 'frontend'],
    desc: 'Portfolio critiques, reusable design systems, and usability testing discussions.',
    purpose: 'Elevate visual clarity, contrast, and interaction craft across web and mobile products.',
    rules: [
      'Ask for specific feedback (layout, contrast, hierarchy, flow).',
      'Credit design inspirations and font/icon sources.',
      'Focus critique on the work, never the creator.',
    ],
    admin: { name: 'Sana Mirza', role: 'Admin', title: 'Product Design Lead' },
    members: [
      { name: 'Sana Mirza', role: 'Admin' },
      { name: 'Ritika Bose', role: 'Moderator' },
      { name: 'Aditya Roy', role: 'Member' },
    ],
    posts: [
      { id: 'p6', author: 'Sana Mirza', role: 'Admin', time: 'Today', text: 'Accessibility check: aim for at least 4.5:1 contrast on body text and labels.' },
    ],
    activities: [
      'Live UI Critique · Saturdays 11:00 AM',
      'Design Tokens Workshop · Thursdays 6:00 PM',
    ],
  },
  {
    id: 'founders-hub',
    name: 'Founders & Strategy',
    category: 'Business',
    accent: '#6E6342',
    initials: 'FS',
    tags: ['business', 'startup', 'entrepreneur', 'strategy', 'finance', 'marketing'],
    desc: 'Validate ideas, refine pitches, and share sustainable product growth playbooks.',
    purpose: 'Connect builders who want practical feedback on strategy, pricing, and execution.',
    rules: [
      'Share lessons learned honestly — avoid hype claims.',
      'No unsolicited cold pitching in discussion threads.',
      'Give thoughtful user-focused feedback on demos.',
    ],
    admin: { name: 'Harsh Vardhan', role: 'Admin', title: 'Strategy Mentor' },
    members: [
      { name: 'Harsh Vardhan', role: 'Admin' },
      { name: 'Divya Menon', role: 'Moderator' },
      { name: 'Kunal Shah', role: 'Member' },
    ],
    posts: [
      { id: 'p7', author: 'Harsh Vardhan', role: 'Admin', time: 'Yesterday', text: 'What problem did you talk to real users about this week?' },
    ],
    activities: [
      'Pitch Feedback Hour · Sundays 5:00 PM',
      'Weekly Accountability Check-In · Mondays 8:00 AM',
    ],
  },
];

const STORAGE_JOINED = 'lifora_joined_communities_v2';
const STORAGE_POSTS = 'lifora_community_posts_v2';

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function AvatarBadge({ name, accent = '#5F7C66', size = 40 }) {
  const initials = String(name || 'M')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
  return (
    <div
      aria-hidden="true"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '14px',
        background: accent,
        color: '#FFFFFF',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: `${Math.round(size * 0.36)}px`,
        flexShrink: 0,
      }}
    >
      {initials || 'C'}
    </div>
  );
}

function RoleBadge({ role }) {
  const palette =
    role === 'Admin'
      ? { bg: '#FEE2E2', color: '#991B1B' }
      : role === 'Moderator'
        ? { bg: '#EDE9FE', color: '#5B21B6' }
        : { bg: '#EEF3EE', color: '#3D5242' };
  return (
    <span
      style={{
        fontSize: '0.72rem',
        fontWeight: 700,
        padding: '0.18rem 0.55rem',
        borderRadius: '999px',
        background: palette.bg,
        color: palette.color,
        whiteSpace: 'nowrap',
      }}
    >
      {role}
    </span>
  );
}

export default function CommunityPage() {
  const { state } = useApp();
  const [joinedIds, setJoinedIds] = useState(() => loadJson(STORAGE_JOINED, []));
  const [customPosts, setCustomPosts] = useState(() => loadJson(STORAGE_POSTS, {}));
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [detailTab, setDetailTab] = useState('overview'); // 'overview' | 'members' | 'discussions' | 'activities'
  const [confirmJoin, setConfirmJoin] = useState(null);
  const [confirmLeave, setConfirmLeave] = useState(null);
  const [postDraft, setPostDraft] = useState('');
  const [notice, setNotice] = useState('');

  const currentUserName = state.user?.name || state.user?.email || 'LIFORA Member';

  const userKeywords = useMemo(() => {
    const parts = [
      ...(state.selectedAreas || []),
      ...(state.user?.focusTopics || []),
      ...(state.user?.focusAreas || []),
      ...(state.user?.skills || []),
      state.mainGoal || '',
      state.user?.mainGoal || '',
    ];
    return parts.join(' ').toLowerCase();
  }, [state.selectedAreas, state.user, state.mainGoal]);

  const categories = useMemo(
    () => ['All', 'Recommended', ...new Set(ALL_COMMUNITIES.map((c) => c.category))],
    []
  );

  const enriched = useMemo(() => {
    return ALL_COMMUNITIES.map((c) => {
      const isJoined = joinedIds.includes(c.id);
      const recommended = c.tags.some((t) => userKeywords.includes(t));
      const members = isJoined && !c.members.some((m) => m.name === currentUserName)
        ? [...c.members, { name: currentUserName, role: 'Member' }]
        : c.members;
      const posts = [...(customPosts[c.id] || []), ...c.posts];
      return { ...c, isJoined, recommended, members, posts };
    });
  }, [currentUserName, customPosts, joinedIds, userKeywords]);

  const joinedCommunities = useMemo(() => enriched.filter((c) => c.isJoined), [enriched]);

  const discovered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enriched.filter((c) => {
      if (categoryFilter === 'Recommended' && !c.recommended) return false;
      if (categoryFilter !== 'All' && categoryFilter !== 'Recommended' && c.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.purpose.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, enriched, searchQuery]);

  const activeCommunity = useMemo(
    () => enriched.find((c) => c.id === selectedId) || null,
    [enriched, selectedId]
  );

  function executeJoin(community) {
    setJoinedIds((prev) => {
      if (prev.includes(community.id)) return prev;
      const next = [...prev, community.id];
      try {
        localStorage.setItem(STORAGE_JOINED, JSON.stringify(next));
      } catch (_) {}
      return next;
    });
    setConfirmJoin(null);
    setSelectedId(community.id);
    setDetailTab('discussions');
    setNotice(`You successfully joined "${community.name}". It is now available under My Joined Communities.`);
    setTimeout(() => setNotice(''), 5000);
  }

  function executeLeave(community) {
    setJoinedIds((prev) => {
      const next = prev.filter((id) => id !== community.id);
      try {
        localStorage.setItem(STORAGE_JOINED, JSON.stringify(next));
      } catch (_) {}
      return next;
    });
    setConfirmLeave(null);
    setNotice(`You left "${community.name}".`);
    setTimeout(() => setNotice(''), 4000);
  }

  function handleAddPost(e, communityId) {
    e.preventDefault();
    const text = postDraft.trim();
    if (!text) return;
    const nextPost = {
      id: `post-${Date.now()}`,
      author: currentUserName,
      role: 'Member',
      time: 'Just now',
      text,
    };
    setCustomPosts((prev) => {
      const next = { ...prev, [communityId]: [nextPost, ...(prev[communityId] || [])] };
      try {
        localStorage.setItem(STORAGE_POSTS, JSON.stringify(next));
      } catch (_) {}
      return next;
    });
    setPostDraft('');
  }

  return (
    <div className="page-content lf-animate-in">
      <div className="page-header">
        <div>
          <span className="eyebrow">LIFORA Community</span>
          <h2 style={{ margin: 0, color: 'var(--text)' }}>Discover &amp; Manage Communities</h2>
          <p style={{ color: 'var(--muted)', margin: '0.25rem 0 0', fontSize: '0.92rem' }}>
            Preview community details, members, rules, and admins before joining.
          </p>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          style={{
            marginBottom: '1rem',
            padding: '0.85rem 1.1rem',
            borderRadius: '14px',
            background: 'var(--surface-sage)',
            color: 'var(--sage-700)',
            border: '1px solid var(--sage-300)',
            fontWeight: 700,
            fontSize: '0.9rem',
          }}
        >
          ✓ {notice}
        </div>
      )}

      {/* MY JOINED COMMUNITIES */}
      <section className="lf-card" style={{ padding: '1.35rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text)' }}>
            My Joined Communities ({joinedCommunities.length})
          </h3>
          <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            Open any joined community to view members, posts, and activities
          </span>
        </div>

        {joinedCommunities.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
            You have not joined any communities yet. View details on any community below to join.
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '0.85rem' }}>
            {joinedCommunities.map((c) => (
              <article
                key={`joined-${c.id}`}
                style={{
                  padding: '1rem',
                  borderRadius: '14px',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--surface-strong)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.55rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <AvatarBadge name={c.initials} accent={c.accent} size={42} />
                  <div>
                    <strong style={{ color: 'var(--text)', fontSize: '0.98rem', display: 'block' }}>{c.name}</strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                      {c.category} · {c.members.length} members
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <button
                    type="button"
                    className="primary-btn"
                    style={{ flex: 1, padding: '0.48rem 0.75rem', fontSize: '0.82rem' }}
                    onClick={() => { setSelectedId(c.id); setDetailTab('discussions'); }}
                  >
                    Open {c.name}
                  </button>
                  <button
                    type="button"
                    className="ghost-btn"
                    style={{ color: 'var(--accent-rose)', fontSize: '0.8rem' }}
                    onClick={() => setConfirmLeave(c)}
                  >
                    Leave
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ACTIVE COMMUNITY DETAILS PANEL */}
      {activeCommunity && (
        <section
          className="lf-card"
          style={{
            padding: '1.5rem',
            marginBottom: '1.5rem',
            border: '2px solid var(--sage-500)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <AvatarBadge name={activeCommunity.initials} accent={activeCommunity.accent} size={56} />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <h3 style={{ margin: 0, fontSize: '1.35rem', color: 'var(--text)' }}>{activeCommunity.name}</h3>
                  <span className="lf-pill-sage">{activeCommunity.category}</span>
                </div>
                <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.9rem' }}>
                  {activeCommunity.members.length} members · Admin: <strong style={{ color: 'var(--text)' }}>{activeCommunity.admin.name}</strong>
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {activeCommunity.isJoined ? (
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ color: 'var(--accent-rose)' }}
                  onClick={() => setConfirmLeave(activeCommunity)}
                >
                  Leave {activeCommunity.name}
                </button>
              ) : (
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => setConfirmJoin(activeCommunity)}
                >
                  Join {activeCommunity.name}
                </button>
              )}
              <button type="button" className="ghost-btn" onClick={() => setSelectedId(null)}>
                Close
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {[
              { key: 'overview', label: 'Details & Rules' },
              { key: 'members', label: `Members (${activeCommunity.members.length})` },
              { key: 'discussions', label: `Posts & Discussions (${activeCommunity.posts.length})` },
              { key: 'activities', label: `Activities (${activeCommunity.activities.length})` },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                className={detailTab === t.key ? 'primary-btn' : 'ghost-btn'}
                style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                onClick={() => setDetailTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {detailTab === 'overview' && (
            <div style={{ display: 'grid', gap: '0.9rem', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              <div>
                <strong style={{ color: 'var(--text)' }}>Description:</strong> {activeCommunity.desc}
              </div>
              <div>
                <strong style={{ color: 'var(--text)' }}>Purpose:</strong> {activeCommunity.purpose}
              </div>
              <div style={{ padding: '0.9rem', borderRadius: '12px', background: 'var(--surface-strong)', border: '1px solid var(--border)' }}>
                <strong style={{ color: 'var(--text)', display: 'block', marginBottom: '0.35rem' }}>Community Admin</strong>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <AvatarBadge name={activeCommunity.admin.name} accent={activeCommunity.accent} size={36} />
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--text)' }}>
                      {activeCommunity.admin.name} <RoleBadge role="Admin" />
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{activeCommunity.admin.title}</div>
                  </div>
                </div>
              </div>
              <div>
                <strong style={{ color: 'var(--text)', display: 'block', marginBottom: '0.35rem' }}>Joining Rules</strong>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', lineHeight: 1.7 }}>
                  {activeCommunity.rules.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {detailTab === 'members' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.7rem' }}>
              {activeCommunity.members.map((m) => (
                <div
                  key={`${m.name}-${m.role}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.7rem',
                    padding: '0.75rem',
                    borderRadius: '12px',
                    background: 'var(--surface-strong)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <AvatarBadge name={m.name} accent={activeCommunity.accent} size={38} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.9rem' }}>{m.name}</div>
                    <RoleBadge role={m.role} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {detailTab === 'discussions' && (
            <div style={{ display: 'grid', gap: '0.85rem' }}>
              {activeCommunity.isJoined ? (
                <form onSubmit={(e) => handleAddPost(e, activeCommunity.id)} style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <input
                    className="lf-input"
                    type="text"
                    placeholder={`Share a post or question in ${activeCommunity.name}...`}
                    value={postDraft}
                    onChange={(e) => setPostDraft(e.target.value)}
                    style={{ flex: 1, minWidth: '220px' }}
                    required
                  />
                  <button type="submit" className="primary-btn">Post</button>
                </form>
              ) : (
                <div style={{ padding: '0.75rem 1rem', borderRadius: '12px', background: 'var(--surface-strong)', fontSize: '0.88rem', color: 'var(--muted)' }}>
                  Join <strong>{activeCommunity.name}</strong> to publish posts and join discussions.
                </div>
              )}

              {activeCommunity.posts.map((p) => (
                <div
                  key={p.id}
                  style={{
                    padding: '0.95rem 1.1rem',
                    borderRadius: '14px',
                    background: 'var(--surface-strong)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                    <AvatarBadge name={p.author} accent={activeCommunity.accent} size={28} />
                    <strong style={{ color: 'var(--text)', fontSize: '0.88rem' }}>{p.author}</strong>
                    <RoleBadge role={p.role} />
                    <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>· {p.time}</span>
                  </div>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.55 }}>{p.text}</p>
                </div>
              ))}
            </div>
          )}

          {detailTab === 'activities' && (
            <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-secondary)', lineHeight: 1.9, fontSize: '0.92rem' }}>
              {activeCommunity.activities.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* SEARCH & FILTER */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1rem' }}>
        <input
          className="lf-input"
          type="search"
          placeholder="Search communities by name, category, or topic..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ flex: 1, minWidth: '220px' }}
        />
        <select
          className="lf-input"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{ width: 'auto', minWidth: '170px' }}
          aria-label="Filter communities by category"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* DISCOVER COMMUNITIES GRID */}
      <div className="community-grid">
        {discovered.length === 0 ? (
          <div className="lf-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted)' }}>
            No communities match your search and filter.
          </div>
        ) : (
          discovered.map((c) => (
            <article
              key={c.id}
              className="lf-card"
              style={{
                padding: '1.35rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <AvatarBadge name={c.initials} accent={c.accent} size={46} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.08rem', color: 'var(--text)' }}>{c.name}</h3>
                    {c.recommended && (
                      <span className="lf-pill-sage" style={{ fontSize: '0.7rem' }}>Recommended</span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                    {c.category} · {c.members.length} members · Admin: {c.admin.name}
                  </div>
                </div>
              </div>

              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                {c.desc}
              </p>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.8rem', lineHeight: 1.45 }}>
                <strong style={{ color: 'var(--text)' }}>Purpose:</strong> {c.purpose}
              </p>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: 'auto', paddingTop: '0.4rem' }}>
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ flex: 1, padding: '0.55rem 0.75rem', fontSize: '0.82rem' }}
                  onClick={() => { setSelectedId(c.id); setDetailTab('overview'); }}
                >
                  View Community Details
                </button>
                {c.isJoined ? (
                  <button
                    type="button"
                    className="ghost-btn"
                    style={{ color: 'var(--accent-rose)', fontSize: '0.82rem', padding: '0.55rem 0.85rem' }}
                    onClick={() => setConfirmLeave(c)}
                  >
                    Leave {c.name}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="primary-btn"
                    style={{ flex: 1, padding: '0.55rem 0.75rem', fontSize: '0.82rem' }}
                    onClick={() => setConfirmJoin(c)}
                  >
                    Join {c.name}
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      {/* JOIN CONFIRMATION MODAL */}
      {confirmJoin && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed', inset: 0, zIndex: 99999, background: 'rgba(15,23,42,0.75)',
            backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.25rem',
          }}
        >
          <div className="lf-card" style={{ width: '100%', maxWidth: '460px', padding: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.9rem' }}>
              <AvatarBadge name={confirmJoin.initials} accent={confirmJoin.accent} size={46} />
              <div>
                <h3 style={{ margin: 0, color: 'var(--text)' }}>Join {confirmJoin.name}?</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                  {confirmJoin.category} · {confirmJoin.members.length} members · Admin: {confirmJoin.admin.name}
                </span>
              </div>
            </div>
            <p style={{ margin: '0 0 0.7rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {confirmJoin.purpose}
            </p>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '1.2rem' }}>
              <strong style={{ color: 'var(--text)' }}>Rules:</strong>
              <ul style={{ margin: '0.3rem 0 0', paddingLeft: '1.2rem' }}>
                {confirmJoin.rules.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="secondary-btn" onClick={() => setConfirmJoin(null)}>Cancel</button>
              <button type="button" className="primary-btn" onClick={() => executeJoin(confirmJoin)}>
                Confirm Join {confirmJoin.name}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LEAVE CONFIRMATION MODAL */}
      {confirmLeave && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed', inset: 0, zIndex: 99999, background: 'rgba(15,23,42,0.75)',
            backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.25rem',
          }}
        >
          <div className="lf-card" style={{ width: '100%', maxWidth: '420px', padding: '1.65rem' }}>
            <h3 style={{ margin: '0 0 0.5rem', color: 'var(--text)' }}>Leave {confirmLeave.name}?</h3>
            <p style={{ margin: '0 0 1.2rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Are you sure you want to leave <strong>{confirmLeave.name}</strong>? You can rejoin anytime.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="secondary-btn" onClick={() => setConfirmLeave(null)}>Cancel</button>
              <button
                type="button"
                className="primary-btn"
                style={{ background: '#B86B6B', color: '#FFFFFF' }}
                onClick={() => executeLeave(confirmLeave)}
              >
                Confirm Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
