import { DEFAULT_LEARNING_BOOKS, DEFAULT_LEARNING_CATEGORIES, parseYouTubeEmbed } from '../data/learningLibraryData';

const CATALOG_KEY = 'lifora_learning_catalog_overrides_v1';
const USER_PREFIX = 'lifora_learning_user_v1_';

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getApiBase() {
  return (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
}

async function apiRequest(path, options = {}) {
  const base = getApiBase();
  if (!base) return null;
  const token = localStorage.getItem('lifora_token') || localStorage.getItem('token') || '';
  if (!token && options.requireAuth !== false) return null;
  try {
    const res = await fetch(`${base}/api/v1/learning${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export function getCatalogOverrides() {
  return safeParse(localStorage.getItem(CATALOG_KEY), {
    customCategories: [],
    deletedCategoryIds: [],
    featuredOverrides: {},
    unpublishedCategoryIds: [],
    unpublishedVideoIds: [],
    unpublishedBookIds: [],
    customVideos: [],
    deletedVideoIds: [],
    customBooks: [],
    deletedBookIds: [],
  });
}

function saveCatalogOverrides(next) {
  localStorage.setItem(CATALOG_KEY, JSON.stringify(next));
  return next;
}

export function getMergedCatalog() {
  const ov = getCatalogOverrides();
  const deletedCats = new Set(ov.deletedCategoryIds || []);
  const deletedVids = new Set(ov.deletedVideoIds || []);
  const deletedBooks = new Set(ov.deletedBookIds || []);
  const unpubCats = new Set(ov.unpublishedCategoryIds || []);
  const unpubVids = new Set(ov.unpublishedVideoIds || []);
  const unpubBooks = new Set(ov.unpublishedBookIds || []);

  const baseCats = DEFAULT_LEARNING_CATEGORIES
    .filter((c) => !deletedCats.has(c.id))
    .map((c) => ({
      ...c,
      isPublished: !unpubCats.has(c.id),
      featured: typeof ov.featuredOverrides?.[c.id] === 'boolean' ? ov.featuredOverrides[c.id] : c.featured,
      videos: [
        ...(c.videos || []).filter((v) => !deletedVids.has(v.id)),
        ...(ov.customVideos || []).filter((v) => v.categoryId === c.id && !deletedVids.has(v.id)),
      ].map((v) => ({ ...v, isPublished: !unpubVids.has(v.id) })),
    }));

  const extraCats = (ov.customCategories || [])
    .filter((c) => !deletedCats.has(c.id))
    .map((c, i) => ({
      ...c,
      order: baseCats.length + i + 1,
      isPublished: !unpubCats.has(c.id),
      featured: typeof ov.featuredOverrides?.[c.id] === 'boolean' ? ov.featuredOverrides[c.id] : Boolean(c.featured),
      videos: (ov.customVideos || [])
        .filter((v) => v.categoryId === c.id && !deletedVids.has(v.id))
        .map((v) => ({ ...v, isPublished: !unpubVids.has(v.id) })),
    }));

  const books = [
    ...DEFAULT_LEARNING_BOOKS.filter((b) => !deletedBooks.has(b.id)),
    ...(ov.customBooks || []).filter((b) => !deletedBooks.has(b.id)),
  ].map((b) => ({ ...b, isPublished: !unpubBooks.has(b.id) }));

  return {
    categories: [...baseCats, ...extraCats],
    books,
  };
}

export function getStudentLearningKey(user) {
  const id = user?.id || user?.email || 'guest';
  return `${USER_PREFIX}${String(id).toLowerCase().replace(/[^a-z0-9_-]/g, '_')}`;
}

const EMPTY_USER_STATE = {
  selectedTopicIds: [],
  savedCategoryIds: [],
  savedVideoIds: [],
  savedBookIds: [],
  completedVideoIds: [],
  readingBookIds: [],
  completedBookIds: [],
  recentlyWatched: [],
  trackedSeconds: 0,
};

export function getStudentLearningState(user) {
  const raw = safeParse(localStorage.getItem(getStudentLearningKey(user)), null);
  return { ...EMPTY_USER_STATE, ...(raw || {}) };
}

function saveStudentLearningState(user, state) {
  localStorage.setItem(getStudentLearningKey(user), JSON.stringify(state));
  return state;
}

function toggleInList(list, id) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function setSelectedTopics(user, topicIds) {
  const st = getStudentLearningState(user);
  const uniqueIds = Array.from(new Set((topicIds || []).filter(Boolean)));
  const next = { ...st, selectedTopicIds: uniqueIds };
  saveStudentLearningState(user, next);
  apiRequest('/my-topics', {
    method: 'PUT',
    body: JSON.stringify({ topicIds: uniqueIds }),
  });
  return next;
}

export function toggleSelectedTopic(user, categoryId) {
  const st = getStudentLearningState(user);
  return setSelectedTopics(user, toggleInList(st.selectedTopicIds || [], categoryId));
}

export function matchTopicIdsFromCourses(catalog, courseNames = []) {
  const cats = (catalog?.categories || []).filter((c) => c.isPublished !== false);
  const matched = new Set();

  for (const rawCourse of courseNames || []) {
    const course = normalizeLabel(rawCourse);
    if (!course) continue;
    const courseTokens = course.split(' ').filter((t) => t.length >= 2 && t !== 'and' && t !== 'for');

    for (const cat of cats) {
      const catName = normalizeLabel(cat.name);
      const skillText = (cat.skills || []).map(normalizeLabel).join(' ');
      if (
        catName === course ||
        catName.includes(course) ||
        course.includes(catName) ||
        (skillText && (skillText.includes(course) || courseTokens.some((tok) => tok.length >= 3 && skillText.split(' ').includes(tok))))
      ) {
        matched.add(cat.id);
        continue;
      }

      const catTokens = catName.split(' ').filter((t) => t.length >= 3 && t !== 'and' && t !== 'for');
      const overlap = courseTokens.filter((tok) => tok.length >= 3 && catTokens.includes(tok));
      if (overlap.length > 0) {
        matched.add(cat.id);
      }
    }
  }

  return Array.from(matched);
}

export function syncTopicsFromCourses(user, courseNames = []) {
  if (!Array.isArray(courseNames) || courseNames.length === 0) {
    return getStudentLearningState(user);
  }
  const catalog = getMergedCatalog();
  const matchedIds = matchTopicIdsFromCourses(catalog, courseNames);
  if (matchedIds.length === 0) {
    return getStudentLearningState(user);
  }
  return setSelectedTopics(user, matchedIds);
}

function normalizeLabel(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function bookMatchesCategory(book, cat) {
  const bc = normalizeLabel(book.category);
  const cn = normalizeLabel(cat.name);
  if (!bc || !cn) return false;
  if (bc === cn || cn.includes(bc) || bc.includes(cn)) return true;
  return (cat.skills || []).some((s) => {
    const sn = normalizeLabel(s);
    return sn.length >= 3 && bc.includes(sn);
  });
}

export function getPersonalizedLibrary(catalog, selectedTopicIds = []) {
  const selectedSet = new Set(selectedTopicIds || []);
  const selectedCategories = (catalog.categories || []).filter(
    (c) => c.isPublished !== false && selectedSet.has(c.id)
  );

  // Deduplicate videos strictly across selected topics (by normalized URL)
  const seenUrls = new Set();
  const videos = [];
  for (const cat of selectedCategories) {
    for (const vid of cat.videos || []) {
      if (vid.isPublished === false) continue;
      const key = String(vid.url || vid.id).trim().toLowerCase();
      if (seenUrls.has(key)) continue;
      seenUrls.add(key);
      videos.push({ ...vid, categoryId: cat.id, categoryName: cat.name, categoryIcon: cat.icon });
    }
  }

  // Deduplicate books strictly across selected topics (by title + author)
  const seenBooks = new Set();
  const books = [];
  for (const book of catalog.books || []) {
    if (book.isPublished === false) continue;
    if (!selectedCategories.some((cat) => bookMatchesCategory(book, cat))) continue;
    const key = `${normalizeLabel(book.title)}::${normalizeLabel(book.author)}`;
    if (seenBooks.has(key)) continue;
    seenBooks.add(key);
    books.push(book);
  }

  return { selectedCategories, videos, books };
}

export function toggleSavedCategory(user, categoryId) {
  const st = getStudentLearningState(user);
  const next = { ...st, savedCategoryIds: toggleInList(st.savedCategoryIds, categoryId) };
  saveStudentLearningState(user, next);
  apiRequest('/saved', {
    method: 'POST',
    body: JSON.stringify({ resourceType: 'category', resourceId: categoryId, saved: next.savedCategoryIds.includes(categoryId) }),
  });
  return next;
}

export function toggleSavedVideo(user, videoId) {
  const st = getStudentLearningState(user);
  const next = { ...st, savedVideoIds: toggleInList(st.savedVideoIds, videoId) };
  saveStudentLearningState(user, next);
  apiRequest('/saved', {
    method: 'POST',
    body: JSON.stringify({ resourceType: 'video', resourceId: videoId, saved: next.savedVideoIds.includes(videoId) }),
  });
  return next;
}

export function toggleCompletedVideo(user, videoId) {
  const st = getStudentLearningState(user);
  const completedVideoIds = toggleInList(st.completedVideoIds, videoId);
  const next = { ...st, completedVideoIds };
  saveStudentLearningState(user, next);
  apiRequest('/progress', {
    method: 'POST',
    body: JSON.stringify({
      resourceType: 'video',
      resourceId: videoId,
      status: completedVideoIds.includes(videoId) ? 'completed' : 'in_progress',
      trackedSeconds: 0,
    }),
  });
  return next;
}

export function recordVideoWatch(user, video, categoryName, secondsDelta = 0) {
  const st = getStudentLearningState(user);
  const entry = {
    id: video.id,
    title: video.title,
    url: video.url,
    categoryName: categoryName || 'Learning Library',
    watchedAt: new Date().toISOString(),
  };
  const filtered = (st.recentlyWatched || []).filter((x) => x.id !== video.id);
  const next = {
    ...st,
    recentlyWatched: [entry, ...filtered].slice(0, 8),
    trackedSeconds: (st.trackedSeconds || 0) + Math.max(0, Math.round(secondsDelta)),
  };
  saveStudentLearningState(user, next);
  if (secondsDelta > 0) {
    apiRequest('/progress', {
      method: 'POST',
      body: JSON.stringify({
        resourceType: 'video',
        resourceId: video.id,
        status: next.completedVideoIds.includes(video.id) ? 'completed' : 'in_progress',
        trackedSeconds: Math.round(secondsDelta),
      }),
    });
  }
  return next;
}

export function toggleSavedBook(user, bookId) {
  const st = getStudentLearningState(user);
  const next = { ...st, savedBookIds: toggleInList(st.savedBookIds, bookId) };
  saveStudentLearningState(user, next);
  apiRequest('/saved', {
    method: 'POST',
    body: JSON.stringify({ resourceType: 'book', resourceId: bookId, saved: next.savedBookIds.includes(bookId) }),
  });
  return next;
}

export function toggleReadingBook(user, bookId) {
  const st = getStudentLearningState(user);
  const readingBookIds = toggleInList(st.readingBookIds, bookId);
  const next = { ...st, readingBookIds };
  saveStudentLearningState(user, next);
  apiRequest('/progress', {
    method: 'POST',
    body: JSON.stringify({
      resourceType: 'book',
      resourceId: bookId,
      status: readingBookIds.includes(bookId) ? 'reading' : 'in_progress',
      trackedSeconds: 0,
    }),
  });
  return next;
}

// ── Admin Catalog Mutations ────────────────────────────────────
export function adminAddCategory(payload) {
  const ov = getCatalogOverrides();
  const id = `cat-custom-${Date.now()}`;
  const cat = {
    id,
    name: payload.name.trim(),
    icon: payload.icon || '📚',
    group: payload.group || 'Technology',
    level: payload.level || 'Intermediate',
    description: (payload.description || '').trim(),
    skills: Array.isArray(payload.skills)
      ? payload.skills
      : String(payload.skills || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
    featured: Boolean(payload.featured),
    videos: [],
  };
  saveCatalogOverrides({ ...ov, customCategories: [...(ov.customCategories || []), cat] });
  apiRequest('/admin/categories', { method: 'POST', body: JSON.stringify(cat) });
  return cat;
}

export function adminToggleFeatured(categoryId, nextValue) {
  const ov = getCatalogOverrides();
  saveCatalogOverrides({
    ...ov,
    featuredOverrides: { ...(ov.featuredOverrides || {}), [categoryId]: Boolean(nextValue) },
  });
  apiRequest(`/admin/categories/${encodeURIComponent(categoryId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ featured: Boolean(nextValue) }),
  });
}

export function adminDeleteCategory(categoryId) {
  const ov = getCatalogOverrides();
  const deletedCategoryIds = Array.from(new Set([...(ov.deletedCategoryIds || []), categoryId]));
  saveCatalogOverrides({ ...ov, deletedCategoryIds });
  apiRequest(`/admin/categories/${encodeURIComponent(categoryId)}`, { method: 'DELETE' });
}

export function adminAddVideo(payload) {
  const ov = getCatalogOverrides();
  const info = parseYouTubeEmbed(payload.url);
  const id = `vid-custom-${Date.now()}`;
  const video = {
    id,
    categoryId: payload.categoryId,
    title: payload.title.trim(),
    url: payload.url.trim(),
    kind: info.type,
    level: payload.level || 'Intermediate',
    embedable: info.embedable,
  };
  saveCatalogOverrides({ ...ov, customVideos: [...(ov.customVideos || []), video] });
  apiRequest('/admin/videos', { method: 'POST', body: JSON.stringify(video) });
  return video;
}

export function adminDeleteVideo(videoId) {
  const ov = getCatalogOverrides();
  const deletedVideoIds = Array.from(new Set([...(ov.deletedVideoIds || []), videoId]));
  saveCatalogOverrides({ ...ov, deletedVideoIds });
  apiRequest(`/admin/videos/${encodeURIComponent(videoId)}`, { method: 'DELETE' });
}

export function adminAddBook(payload) {
  const ov = getCatalogOverrides();
  const palettes = [
    'linear-gradient(135deg, #2563eb, #7c3aed)',
    'linear-gradient(135deg, #4f46e5, #06b6d4)',
    'linear-gradient(135deg, #7c3aed, #ec4899)',
  ];
  const id = `book-custom-${Date.now()}`;
  const book = {
    id,
    category: payload.category.trim(),
    title: payload.title.trim(),
    author: payload.author.trim(),
    description: (payload.description || '').trim(),
    group: payload.group || 'Technology',
    level: payload.level || 'Intermediate',
    gradient: palettes[Math.floor(Math.random() * palettes.length)],
  };
  saveCatalogOverrides({ ...ov, customBooks: [...(ov.customBooks || []), book] });
  apiRequest('/admin/books', { method: 'POST', body: JSON.stringify(book) });
  return book;
}

export function adminTogglePublished(resourceType, resourceId, isPublished) {
  const ov = getCatalogOverrides();
  const field =
    resourceType === 'category'
      ? 'unpublishedCategoryIds'
      : resourceType === 'video'
        ? 'unpublishedVideoIds'
        : 'unpublishedBookIds';
  const current = new Set(ov[field] || []);
  if (isPublished) {
    current.delete(resourceId);
  } else {
    current.add(resourceId);
  }
  saveCatalogOverrides({ ...ov, [field]: Array.from(current) });
}

export function adminDeleteBook(bookId) {
  const ov = getCatalogOverrides();
  const deletedBookIds = Array.from(new Set([...(ov.deletedBookIds || []), bookId]));
  saveCatalogOverrides({ ...ov, deletedBookIds });
  apiRequest(`/admin/books/${encodeURIComponent(bookId)}`, { method: 'DELETE' });
}
