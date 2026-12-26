import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal';
import { parseYouTubeEmbed } from '../../data/learningLibraryData';
import {
  getMergedCatalog,
  getPersonalizedLibrary,
  getStudentLearningState,
  recordVideoWatch,
  setSelectedTopics,
  syncTopicsFromCourses,
  toggleCompletedVideo,
  toggleReadingBook,
  toggleSavedBook,
  toggleSavedCategory,
  toggleSavedVideo,
  toggleSelectedTopic,
} from '../../services/learningLibraryService';

function formatHours(seconds) {
  if (!seconds || seconds < 60) return seconds > 0 ? `${Math.round(seconds)}s tracked` : 'Not tracked yet';
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins}m tracked`;
  return `${(seconds / 3600).toFixed(1)}h tracked`;
}

export default function LearningPage() {
  const { state } = useApp();
  const user = state?.user || {};

  const [catalog, setCatalog] = useState(() => getMergedCatalog());
  const [learningState, setLearningState] = useState(() => getStudentLearningState(user));

  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'videos' | 'books' | 'progress'

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [activeBook, setActiveBook] = useState(null);
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [draftTopicIds, setDraftTopicIds] = useState([]);
  const watchStartRef = useRef(null);

  const selectedTopicIds = learningState.selectedTopicIds || [];

  const openTopicManager = () => {
    setDraftTopicIds([...selectedTopicIds]);
    setShowTopicModal(true);
  };

  const toggleDraftTopic = (id) => {
    setDraftTopicIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const saveTopicSelection = () => {
    setLearningState(setSelectedTopics(user, draftTopicIds));
    setShowTopicModal(false);
  };

  useEffect(() => {
    setCatalog(getMergedCatalog());
    const current = getStudentLearningState(user);
    const step2Courses = user?.focusAreas || state?.selectedAreas || [];
    if ((!current.selectedTopicIds || current.selectedTopicIds.length === 0) && step2Courses.length > 0) {
      setLearningState(syncTopicsFromCourses(user, step2Courses));
    } else {
      setLearningState(current);
    }
  }, [user?.id, user?.email, (user?.focusAreas || state?.selectedAreas || []).join('|')]);

  const flushWatchTime = () => {
    if (activeVideo && watchStartRef.current) {
      const elapsed = Math.floor((Date.now() - watchStartRef.current) / 1000);
      if (elapsed >= 2) {
        setLearningState(recordVideoWatch(user, activeVideo.video, activeVideo.categoryName, elapsed));
      }
      watchStartRef.current = null;
    }
  };

  const openVideoPlayer = (video, categoryName) => {
    flushWatchTime();
    watchStartRef.current = Date.now();
    setLearningState(recordVideoWatch(user, video, categoryName, 0));
    setActiveVideo({ video, categoryName, embed: parseYouTubeEmbed(video.url) });
  };

  const closeVideoPlayer = () => {
    flushWatchTime();
    setActiveVideo(null);
  };

  useEffect(() => () => flushWatchTime(), []);

  const q = searchQuery.trim().toLowerCase();

  const publishedCategories = useMemo(
    () => catalog.categories.filter((c) => c.isPublished !== false),
    [catalog.categories]
  );

  const personalized = useMemo(
    () => getPersonalizedLibrary(catalog, selectedTopicIds),
    [catalog, selectedTopicIds]
  );

  const hasSelectedTopics = personalized.selectedCategories.length > 0;

  const matchesFilters = (group, level) => {
    if (groupFilter !== 'All' && group !== groupFilter) return false;
    if (levelFilter !== 'All' && level !== levelFilter) return false;
    return true;
  };

  const filteredCategories = useMemo(() => {
    const source = hasSelectedTopics ? personalized.selectedCategories : [];
    return source.filter((cat) => {
      if (!matchesFilters(cat.group, cat.level)) return false;
      if (!q) return true;
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        (cat.skills || []).some((s) => s.toLowerCase().includes(q)) ||
        (cat.videos || []).some((v) => v.title.toLowerCase().includes(q))
      );
    });
  }, [hasSelectedTopics, personalized.selectedCategories, q, groupFilter, levelFilter]);

  const filteredRecommendedVideos = useMemo(() => {
    return personalized.videos.filter((vid) => {
      if (levelFilter !== 'All' && (vid.level || 'Intermediate') !== levelFilter) return false;
      if (!q) return true;
      return (
        vid.title.toLowerCase().includes(q) ||
        (vid.categoryName || '').toLowerCase().includes(q)
      );
    });
  }, [personalized.videos, q, levelFilter]);

  const featuredCategories = useMemo(
    () => publishedCategories.filter((c) => c.featured),
    [publishedCategories]
  );

  const filteredBooks = useMemo(() => {
    const source = hasSelectedTopics ? personalized.books : [];
    return source.filter((book) => {
      if (!matchesFilters(book.group, book.level)) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q) ||
        book.description.toLowerCase().includes(q)
      );
    });
  }, [hasSelectedTopics, personalized.books, q, groupFilter, levelFilter]);

  const booksByCategory = useMemo(() => {
    const map = new Map();
    for (const book of filteredBooks) {
      if (!map.has(book.category)) map.set(book.category, []);
      map.get(book.category).push(book);
    }
    return Array.from(map.entries());
  }, [filteredBooks]);

  const allVideos = useMemo(() => {
    const items = [];
    for (const c of catalog.categories) {
      for (const v of c.videos || []) {
        items.push({ ...v, categoryName: c.name });
      }
    }
    return items;
  }, [catalog.categories]);

  const savedVideosList = allVideos.filter((v) => learningState.savedVideoIds.includes(v.id));
  const completedVideosList = allVideos.filter((v) => learningState.completedVideoIds.includes(v.id));
  const savedBooksList = catalog.books.filter((b) => learningState.savedBookIds.includes(b.id));
  const readingBooksList = catalog.books.filter((b) => learningState.readingBookIds.includes(b.id));

  const progressPct = allVideos.length > 0
    ? Math.round((completedVideosList.length / allVideos.length) * 100)
    : 0;

  const badgeStyle = (bg, color) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: '0.22rem 0.6rem',
    borderRadius: '999px',
    fontSize: '0.72rem',
    fontWeight: 700,
    background: bg,
    color,
  });

  const renderCategoryCard = (cat) => {
    const isSaved = learningState.savedCategoryIds.includes(cat.id);
    const videoCount = (cat.videos || []).length;
    const completedInCat = (cat.videos || []).filter((v) => learningState.completedVideoIds.includes(v.id)).length;
    return (
      <article
        key={cat.id}
        style={{
          background: 'var(--surface, #ffffff)',
          border: '1px solid var(--border, #e5e7eb)',
          borderRadius: '18px',
          padding: '1.15rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.7rem',
          boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.6rem' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, rgba(59,130,246,0.16), rgba(139,92,246,0.22))',
            display: 'grid',
            placeItems: 'center',
            fontSize: '1.4rem',
            flexShrink: 0,
          }}>
            {cat.icon}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', justifyContent: 'flex-end' }}>
            <span style={badgeStyle('rgba(99,102,241,0.12)', '#4f46e5')}>{cat.level}</span>
            <span style={badgeStyle(
              videoCount > 0 ? 'rgba(16,185,129,0.14)' : 'rgba(245,158,11,0.16)',
              videoCount > 0 ? '#059669' : '#b45309'
            )}>
              {videoCount > 0 ? `${videoCount} resource${videoCount === 1 ? '' : 's'}` : 'Admin link pending'}
            </span>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--muted, #64748b)', fontWeight: 700 }}>
            #{cat.order} · {cat.group}
          </div>
          <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.02rem', fontWeight: 800, color: 'var(--text, #0f172a)', lineHeight: 1.3 }}>
            {cat.name}
          </h3>
        </div>

        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted, #475569)', lineHeight: 1.45, flex: 1 }}>
          {cat.description}
        </p>

        {videoCount > 0 && completedInCat > 0 && (
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#059669' }}>
            ✓ {completedInCat} / {videoCount} completed
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
          {(cat.skills || []).slice(0, 3).map((skill) => (
            <span key={skill} style={{
              fontSize: '0.7rem',
              padding: '0.18rem 0.5rem',
              borderRadius: '6px',
              background: 'rgba(100,116,139,0.1)',
              color: 'var(--text, #1e293b)',
              fontWeight: 600,
            }}>
              {skill}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.2rem' }}>
          <button
            type="button"
            className="primary-btn"
            onClick={() => setSelectedCategory(cat)}
            style={{
              flex: 1,
              padding: '0.55rem 0.8rem',
              minHeight: 'auto',
              fontSize: '0.82rem',
              background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
            }}
          >
            Explore
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => setLearningState(toggleSavedCategory(user, cat.id))}
            title={isSaved ? 'Remove from My Learning' : 'Save to My Learning'}
            style={{
              padding: '0.55rem 0.75rem',
              minHeight: 'auto',
              fontSize: '0.8rem',
              borderRadius: '10px',
              border: isSaved ? '1px solid #7c3aed' : '1px solid var(--border, #cbd5e1)',
              color: isSaved ? '#6d28d9' : 'var(--text, #0f172a)',
              background: isSaved ? 'rgba(124,58,237,0.1)' : 'transparent',
            }}
          >
            {isSaved ? '★ Saved' : '☆ Save'}
          </button>
        </div>
      </article>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', paddingBottom: '2.5rem' }}>
      {/* ── HERO HEADER & SEARCH ───────────────────────────────── */}
      <section style={{
        background: 'linear-gradient(135deg, #1d4ed8 0%, #4f46e5 52%, #7c3aed 100%)',
        borderRadius: '24px',
        padding: '2rem',
        color: '#ffffff',
        boxShadow: '0 14px 36px rgba(59, 130, 246, 0.25)',
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div style={{ maxWidth: '720px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.9 }}>
              LIFORA Learning Library · 36 Curated Categories
            </div>
            <h1 style={{ margin: '0.4rem 0 0.55rem', fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', fontWeight: 800, color: '#ffffff', lineHeight: 1.15 }}>
              Explore. Learn. Build Your Future.
            </h1>
            <p style={{ margin: 0, fontSize: '0.98rem', color: 'rgba(255,255,255,0.92)', lineHeight: 1.5 }}>
              Discover valuable skills through curated video courses and recommended textbooks.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
            <div style={{ background: 'rgba(255,255,255,0.16)', backdropFilter: 'blur(8px)', padding: '0.75rem 1.1rem', borderRadius: '14px', minWidth: '108px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{catalog.categories.length}</div>
              <div style={{ fontSize: '0.72rem', opacity: 0.9 }}>Categories</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.16)', backdropFilter: 'blur(8px)', padding: '0.75rem 1.1rem', borderRadius: '14px', minWidth: '108px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{allVideos.length}</div>
              <div style={{ fontSize: '0.72rem', opacity: 0.9 }}>Video Links</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.16)', backdropFilter: 'blur(8px)', padding: '0.75rem 1.1rem', borderRadius: '14px', minWidth: '108px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{catalog.books.length}</div>
              <div style={{ fontSize: '0.72rem', opacity: 0.9 }}>Textbooks</div>
            </div>
          </div>
        </div>

        {/* Search + Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.4rem', alignItems: 'center' }}>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by category, book title, author, or skill..."
            style={{
              flex: '1 1 280px',
              padding: '0.78rem 1rem',
              borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.35)',
              background: '#ffffff',
              color: '#0f172a',
              fontSize: '0.92rem',
            }}
          />
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            aria-label="Filter by group"
            style={{ padding: '0.75rem 0.9rem', borderRadius: '12px', border: 'none', background: '#ffffff', color: '#0f172a', fontWeight: 600 }}
          >
            <option value="All">All Tracks</option>
            <option value="Technology">Technology</option>
            <option value="Career Skills">Career Skills</option>
          </select>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            aria-label="Filter by level"
            style={{ padding: '0.75rem 0.9rem', borderRadius: '12px', border: 'none', background: '#ffffff', color: '#0f172a', fontWeight: 600 }}
          >
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        {/* Section Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
          {[
            { key: 'all', label: 'My Personalized Library' },
            { key: 'videos', label: `Recommended Videos (${filteredRecommendedVideos.length})` },
            { key: 'books', label: `Recommended Textbooks (${filteredBooks.length})` },
            { key: 'progress', label: 'My Learning Progress' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '0.45rem 0.95rem',
                borderRadius: '999px',
                border: activeTab === tab.key ? '1px solid #ffffff' : '1px solid rgba(255,255,255,0.35)',
                background: activeTab === tab.key ? '#ffffff' : 'rgba(255,255,255,0.12)',
                color: activeTab === tab.key ? '#312e81' : '#ffffff',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* ── MY SELECTED TOPICS BAR ─────────────────────────────── */}
      <section style={{
        background: 'var(--surface, #ffffff)',
        border: '1px solid var(--border, #e5e7eb)',
        borderRadius: '20px',
        padding: '1.25rem 1.4rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: 'var(--text, #0f172a)' }}>
              My Selected Topics ({personalized.selectedCategories.length})
            </h2>
            <p style={{ margin: '0.15rem 0 0', fontSize: '0.82rem', color: 'var(--muted, #64748b)' }}>
              Your library automatically displays only videos and textbooks matching these topics, with duplicates removed.
            </p>
          </div>
          <button
            type="button"
            onClick={openTopicManager}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.84rem',
              cursor: 'pointer',
            }}
          >
            ⚙ Manage My Topics
          </button>
        </div>

        {!hasSelectedTopics ? (
          <div style={{
            padding: '1.6rem',
            borderRadius: '14px',
            border: '1px dashed #6366f1',
            background: 'rgba(99,102,241,0.06)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text, #0f172a)', marginBottom: '0.35rem' }}>
              Select your learning topics to personalize your library
            </div>
            <p style={{ margin: '0 0 0.9rem', fontSize: '0.86rem', color: 'var(--muted, #475569)' }}>
              No topics are selected yet. Unrelated videos and textbooks are hidden until you choose the topics you care about.
            </p>
            <button
              type="button"
              onClick={openTopicManager}
              style={{
                padding: '0.55rem 1.15rem',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                color: '#ffffff',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              + Choose My Topics
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {personalized.selectedCategories.map((cat) => (
              <span
                key={cat.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.38rem 0.75rem',
                  borderRadius: '999px',
                  background: 'rgba(99,102,241,0.12)',
                  color: 'var(--text, #1e293b)',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  border: '1px solid rgba(99,102,241,0.28)',
                }}
              >
                <span>{cat.icon} {cat.name}</span>
                <button
                  type="button"
                  onClick={() => setLearningState(toggleSelectedTopic(user, cat.id))}
                  aria-label={`Remove ${cat.name}`}
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#4f46e5', fontWeight: 900, fontSize: '0.9rem', lineHeight: 1 }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* ── RECOMMENDED VIDEOS (SELECTED TOPICS ONLY) ──────────── */}
      {(activeTab === 'all' || activeTab === 'videos') && hasSelectedTopics && (
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.9rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: 'var(--text, #0f172a)' }}>
              Recommended Videos
            </h2>
            <span style={{ fontSize: '0.82rem', color: 'var(--muted, #64748b)' }}>
              {filteredRecommendedVideos.length} unique resource{filteredRecommendedVideos.length === 1 ? '' : 's'} matching your topics
            </span>
          </div>

          {filteredRecommendedVideos.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', borderRadius: '18px', border: '1px dashed var(--border, #cbd5e1)', color: 'var(--muted, #64748b)' }}>
              No published videos match your selected topics and current filter. Try selecting more topics or clearing search.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '1rem' }}>
              {filteredRecommendedVideos.map((vid) => {
                const isDone = learningState.completedVideoIds.includes(vid.id);
                const isSaved = learningState.savedVideoIds.includes(vid.id);
                return (
                  <article
                    key={vid.id}
                    style={{
                      background: 'var(--surface, #ffffff)',
                      border: '1px solid var(--border, #e5e7eb)',
                      borderRadius: '16px',
                      padding: '1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.6rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={badgeStyle('rgba(99,102,241,0.12)', '#4f46e5')}>{vid.categoryIcon} {vid.categoryName}</span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted, #64748b)', textTransform: 'capitalize' }}>{vid.kind || 'video'}</span>
                    </div>
                    <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800, color: 'var(--text, #0f172a)', lineHeight: 1.35 }}>
                      {vid.title}
                    </h3>
                    <div style={{ display: 'flex', gap: '0.45rem', marginTop: 'auto', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => openVideoPlayer(vid, vid.categoryName)}
                        style={{ flex: 1, padding: '0.48rem 0.75rem', borderRadius: '9px', border: 'none', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        ▶ Watch
                      </button>
                      <button
                        type="button"
                        onClick={() => setLearningState(toggleSavedVideo(user, vid.id))}
                        style={{ padding: '0.48rem 0.65rem', borderRadius: '9px', border: '1px solid var(--border, #cbd5e1)', background: isSaved ? 'rgba(124,58,237,0.12)' : 'transparent', color: isSaved ? '#6d28d9' : 'var(--text, #0f172a)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        {isSaved ? '★ Saved' : '☆ Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLearningState(toggleCompletedVideo(user, vid.id))}
                        style={{ padding: '0.48rem 0.65rem', borderRadius: '9px', border: 'none', background: isDone ? '#059669' : 'rgba(16,185,129,0.14)', color: isDone ? '#fff' : '#047857', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        {isDone ? '✓ Done' : 'Complete'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ── EXPLORE SELECTED TOPIC CARDS ───────────────────────── */}
      {(activeTab === 'all' || activeTab === 'videos') && hasSelectedTopics && (
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.9rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.18rem', fontWeight: 800, color: 'var(--text, #0f172a)' }}>
              Explore Selected Topic Playlists
            </h2>
            <span style={{ fontSize: '0.82rem', color: 'var(--muted, #64748b)' }}>
              {filteredCategories.length} topic{filteredCategories.length === 1 ? '' : 's'}
            </span>
          </div>

          {filteredCategories.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
              {filteredCategories.map(renderCategoryCard)}
            </div>
          )}
        </section>
      )}

      {/* ── DIGITAL TEXTBOOK LIBRARY ───────────────────────────── */}
      {(activeTab === 'all' || activeTab === 'books') && hasSelectedTopics && (
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: 'var(--text, #0f172a)' }}>
                Recommended Textbooks
              </h2>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--muted, #64748b)' }}>
                Textbooks matching your selected topics only — curated metadata (no pirated PDFs hosted).
              </p>
            </div>
            <span style={{ fontSize: '0.82rem', color: 'var(--muted, #64748b)' }}>{filteredBooks.length} unique books</span>
          </div>

          {booksByCategory.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', borderRadius: '18px', border: '1px dashed var(--border, #cbd5e1)', color: 'var(--muted, #64748b)' }}>
              No textbooks match your search criteria.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
              {booksByCategory.map(([catName, books]) => (
                <div key={catName}>
                  <h3 style={{ margin: '0 0 0.65rem', fontSize: '0.98rem', fontWeight: 800, color: 'var(--text, #1e293b)' }}>
                    {catName}
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.9rem' }}>
                    {books.map((book) => {
                      const isReading = learningState.readingBookIds.includes(book.id);
                      const isSaved = learningState.savedBookIds.includes(book.id);
                      return (
                        <article
                          key={book.id}
                          style={{
                            background: 'var(--surface, #ffffff)',
                            border: '1px solid var(--border, #e5e7eb)',
                            borderRadius: '16px',
                            padding: '1rem',
                            display: 'flex',
                            gap: '0.85rem',
                            alignItems: 'stretch',
                          }}
                        >
                          <div style={{
                            width: '58px',
                            borderRadius: '10px',
                            background: book.gradient,
                            color: '#ffffff',
                            display: 'grid',
                            placeItems: 'center',
                            fontWeight: 800,
                            fontSize: '0.95rem',
                            flexShrink: 0,
                          }}>
                            {book.title.slice(0, 2).toUpperCase()}
                          </div>
                          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem', minWidth: 0 }}>
                            <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text, #0f172a)', lineHeight: 1.3 }}>
                              {book.title}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--muted, #64748b)', fontWeight: 600 }}>
                              {book.author}
                            </div>
                            <p style={{ margin: '0.15rem 0 0.35rem', fontSize: '0.78rem', color: 'var(--muted, #475569)', lineHeight: 1.4, flex: 1 }}>
                              {book.description}
                            </p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                              <button
                                type="button"
                                onClick={() => setActiveBook(book)}
                                style={{
                                  padding: '0.35rem 0.65rem',
                                  borderRadius: '8px',
                                  border: '1px solid var(--border, #cbd5e1)',
                                  background: 'transparent',
                                  color: 'var(--text, #0f172a)',
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Read about this book
                              </button>
                              <button
                                type="button"
                                onClick={() => setLearningState(toggleReadingBook(user, book.id))}
                                style={{
                                  padding: '0.35rem 0.65rem',
                                  borderRadius: '8px',
                                  border: 'none',
                                  background: isReading ? '#059669' : 'linear-gradient(135deg, #2563eb, #7c3aed)',
                                  color: '#ffffff',
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                {isReading ? '✓ Reading' : 'Mark as Reading'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setLearningState(toggleSavedBook(user, book.id))}
                                aria-label="Save textbook"
                                style={{
                                  padding: '0.35rem 0.55rem',
                                  borderRadius: '8px',
                                  border: isSaved ? '1px solid #7c3aed' : '1px solid var(--border, #cbd5e1)',
                                  background: isSaved ? 'rgba(124,58,237,0.1)' : 'transparent',
                                  color: isSaved ? '#6d28d9' : 'var(--muted, #64748b)',
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                {isSaved ? '★' : '☆'}
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ── MY LEARNING DASHBOARD ──────────────────────────────── */}
      {(activeTab === 'all' || activeTab === 'progress') && (
        <section style={{
          background: 'var(--surface, #ffffff)',
          border: '1px solid var(--border, #e5e7eb)',
          borderRadius: '22px',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: 'var(--text, #0f172a)' }}>
                My Learning Progress
              </h2>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--muted, #64748b)' }}>
                Personal tracker linked to your LIFORA account ({user.email || 'Student'}).
              </p>
            </div>
            <span style={badgeStyle('rgba(59,130,246,0.14)', '#1d4ed8')}>
              {formatHours(learningState.trackedSeconds)}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.85rem' }}>
            {[
              { label: 'Saved Videos', value: savedVideosList.length, color: '#2563eb' },
              { label: 'Completed Videos', value: completedVideosList.length, color: '#059669' },
              { label: 'Saved Textbooks', value: savedBooksList.length, color: '#7c3aed' },
              { label: 'Currently Reading', value: readingBooksList.length, color: '#d97706' },
            ].map((stat) => (
              <div key={stat.label} style={{
                padding: '0.95rem',
                borderRadius: '14px',
                border: '1px solid var(--border, #e2e8f0)',
                background: 'rgba(148,163,184,0.06)',
              }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: stat.color }}>{stat.value}</div>
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--muted, #64748b)' }}>{stat.label}</div>
              </div>
            ))}
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text, #0f172a)' }}>
              <span>Overall Video Completion</span>
              <span>{progressPct}% ({completedVideosList.length}/{allVideos.length})</span>
            </div>
            <div style={{ height: '10px', borderRadius: '999px', background: 'rgba(148,163,184,0.2)', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${progressPct}%`,
                borderRadius: '999px',
                background: 'linear-gradient(90deg, #2563eb, #7c3aed)',
                transition: 'width 0.3s ease',
              }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            <div>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.92rem', fontWeight: 800, color: 'var(--text, #0f172a)' }}>Recently Watched</h3>
              {(learningState.recentlyWatched || []).length === 0 ? (
                <div style={{ fontSize: '0.82rem', color: 'var(--muted, #64748b)' }}>No videos watched yet. Open any category to begin.</div>
              ) : (
                <ul style={{ margin: 0, paddingLeft: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.82rem' }}>
                  {learningState.recentlyWatched.map((item) => (
                    <li key={item.id} style={{ color: 'var(--text, #1e293b)' }}>
                      <button
                        type="button"
                        onClick={() => openVideoPlayer({ id: item.id, title: item.title, url: item.url }, item.categoryName)}
                        style={{ background: 'none', border: 'none', padding: 0, color: '#2563eb', fontWeight: 700, cursor: 'pointer', textAlign: 'left' }}
                      >
                        {item.title}
                      </button>
                      <span style={{ color: 'var(--muted, #64748b)' }}> · {item.categoryName}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.92rem', fontWeight: 800, color: 'var(--text, #0f172a)' }}>Currently Reading</h3>
              {readingBooksList.length === 0 ? (
                <div style={{ fontSize: '0.82rem', color: 'var(--muted, #64748b)' }}>Click &ldquo;Mark as Reading&rdquo; on any textbook to track it here.</div>
              ) : (
                <ul style={{ margin: 0, paddingLeft: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--text, #1e293b)' }}>
                  {readingBooksList.map((b) => (
                    <li key={b.id}><strong>{b.title}</strong> — {b.author}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── MANAGE MY TOPICS MODAL ─────────────────────────────── */}
      {showTopicModal && (
        <Modal title="Manage My Learning Topics" onClose={() => setShowTopicModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--muted, #475569)' }}>
              Select one or more topics you want to learn. Your Recommended Videos and Recommended Textbooks will update automatically.
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text, #0f172a)' }}>
              <span>{draftTopicIds.length} topic{draftTopicIds.length === 1 ? '' : 's'} selected</span>
              {draftTopicIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDraftTopicIds([])}
                  style={{ background: 'none', border: 'none', color: '#dc2626', fontWeight: 700, cursor: 'pointer', fontSize: '0.78rem' }}
                >
                  Clear All
                </button>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem', maxHeight: '340px', overflowY: 'auto', paddingRight: '0.2rem' }}>
              {publishedCategories.map((cat) => {
                const active = draftTopicIds.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleDraftTopic(cat.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.6rem 0.75rem',
                      borderRadius: '10px',
                      border: active ? '2px solid #4f46e5' : '1px solid var(--border, #cbd5e1)',
                      background: active ? 'rgba(79,70,229,0.12)' : 'var(--surface, #ffffff)',
                      color: 'var(--text, #0f172a)',
                      fontSize: '0.82rem',
                      fontWeight: active ? 700 : 500,
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{cat.icon}</span>
                    <span style={{ flex: 1 }}>{cat.name}</span>
                    {active && <span style={{ color: '#4f46e5', fontWeight: 900 }}>✓</span>}
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border, #e2e8f0)' }}>
              <button
                type="button"
                onClick={() => setShowTopicModal(false)}
                style={{ padding: '0.55rem 1rem', borderRadius: '10px', border: '1px solid var(--border, #cbd5e1)', background: 'transparent', color: 'var(--text, #0f172a)', fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveTopicSelection}
                style={{ padding: '0.55rem 1.2rem', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}
              >
                Save My Topics
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── CATEGORY RESOURCES MODAL ───────────────────────────── */}
      {selectedCategory && (
        <Modal
          title={`${selectedCategory.icon} ${selectedCategory.name}`}
          onClose={() => setSelectedCategory(null)}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted, #475569)' }}>{selectedCategory.description}</p>
            {(selectedCategory.videos || []).length === 0 ? (
              <div style={{ padding: '1.25rem', borderRadius: '12px', background: 'rgba(245,158,11,0.12)', color: '#92400e', fontSize: '0.86rem' }}>
                No YouTube URLs are configured for this category yet. Authorized admins can add playlists or videos from the Admin Portal → Learning Library.
              </div>
            ) : (
              selectedCategory.videos.map((vid) => {
                const isDone = learningState.completedVideoIds.includes(vid.id);
                const isSaved = learningState.savedVideoIds.includes(vid.id);
                return (
                  <div
                    key={vid.id}
                    style={{
                      padding: '0.85rem',
                      borderRadius: '12px',
                      border: '1px solid var(--border, #e2e8f0)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.6rem',
                    }}
                  >
                    <div style={{ minWidth: '180px', flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text, #0f172a)' }}>{vid.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted, #64748b)', textTransform: 'capitalize' }}>
                        {vid.kind || 'video'} · {vid.level || selectedCategory.level}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <button
                        type="button"
                        onClick={() => openVideoPlayer(vid, selectedCategory.name)}
                        style={{ padding: '0.4rem 0.75rem', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        ▶ Watch
                      </button>
                      <button
                        type="button"
                        onClick={() => setLearningState(toggleSavedVideo(user, vid.id))}
                        style={{ padding: '0.4rem 0.65rem', borderRadius: '8px', border: '1px solid var(--border, #cbd5e1)', background: isSaved ? 'rgba(124,58,237,0.12)' : 'transparent', color: isSaved ? '#6d28d9' : 'var(--text, #0f172a)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        {isSaved ? '★ Saved' : '☆ Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLearningState(toggleCompletedVideo(user, vid.id))}
                        style={{ padding: '0.4rem 0.65rem', borderRadius: '8px', border: 'none', background: isDone ? '#059669' : 'rgba(16,185,129,0.14)', color: isDone ? '#fff' : '#047857', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        {isDone ? '✓ Completed' : 'Mark Done'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Modal>
      )}

      {/* ── EMBEDDED YOUTUBE PLAYER MODAL ──────────────────────── */}
      {activeVideo && (
        <Modal
          title={activeVideo.video.title}
          onClose={closeVideoPlayer}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--muted, #64748b)' }}>
              Category: {activeVideo.categoryName}
            </div>

            {activeVideo.embed.embedable ? (
              <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', borderRadius: '14px', background: '#0f172a' }}>
                <iframe
                  src={activeVideo.embed.embedUrl}
                  title={activeVideo.video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
                />
              </div>
            ) : (
              <div style={{ padding: '1.5rem', borderRadius: '14px', background: 'rgba(59,130,246,0.1)', color: 'var(--text, #0f172a)', textAlign: 'center' }}>
                <p style={{ margin: '0 0 0.75rem', fontSize: '0.9rem' }}>
                  This resource is a YouTube {activeVideo.embed.type} link that cannot be embedded inline. Open it directly on YouTube.
                </p>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', justifyContent: 'space-between', alignItems: 'center' }}>
              <a
                href={activeVideo.embed.watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.5rem 0.9rem',
                  borderRadius: '10px',
                  background: '#dc2626',
                  color: '#ffffff',
                  textDecoration: 'none',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                }}
              >
                Watch on YouTube ↗
              </a>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setLearningState(toggleSavedVideo(user, activeVideo.video.id))}
                  style={{ padding: '0.5rem 0.85rem', borderRadius: '10px', border: '1px solid var(--border, #cbd5e1)', background: 'transparent', color: 'var(--text, #0f172a)', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  {learningState.savedVideoIds.includes(activeVideo.video.id) ? '★ Saved' : '☆ Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setLearningState(toggleCompletedVideo(user, activeVideo.video.id))}
                  style={{
                    padding: '0.5rem 0.85rem',
                    borderRadius: '10px',
                    border: 'none',
                    background: learningState.completedVideoIds.includes(activeVideo.video.id) ? '#059669' : 'linear-gradient(135deg, #2563eb, #7c3aed)',
                    color: '#ffffff',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {learningState.completedVideoIds.includes(activeVideo.video.id) ? '✓ Completed' : 'Mark as Completed'}
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* ── BOOK DETAILS MODAL ─────────────────────────────────── */}
      {activeBook && (
        <Modal title={activeBook.title} onClose={() => setActiveBook(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center' }}>
              <div style={{ width: '56px', height: '72px', borderRadius: '10px', background: activeBook.gradient, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800 }}>
                {activeBook.title.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--text, #0f172a)' }}>{activeBook.author}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted, #64748b)' }}>{activeBook.category} · {activeBook.level}</div>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text, #1e293b)', lineHeight: 1.55 }}>{activeBook.description}</p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setLearningState(toggleReadingBook(user, activeBook.id))}
                style={{ padding: '0.5rem 0.9rem', borderRadius: '10px', border: 'none', background: learningState.readingBookIds.includes(activeBook.id) ? '#059669' : 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
              >
                {learningState.readingBookIds.includes(activeBook.id) ? '✓ Marked as Reading' : 'Mark as Reading'}
              </button>
              <button
                type="button"
                onClick={() => setLearningState(toggleSavedBook(user, activeBook.id))}
                style={{ padding: '0.5rem 0.9rem', borderRadius: '10px', border: '1px solid var(--border, #cbd5e1)', background: 'transparent', color: 'var(--text, #0f172a)', fontWeight: 700, cursor: 'pointer' }}
              >
                {learningState.savedBookIds.includes(activeBook.id) ? '★ Saved' : '☆ Save Book'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
