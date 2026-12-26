import { useState } from 'react';
import {
  adminAddBook,
  adminAddCategory,
  adminAddVideo,
  adminDeleteBook,
  adminDeleteCategory,
  adminDeleteVideo,
  adminToggleFeatured,
  adminTogglePublished,
  getMergedCatalog,
} from '../../services/learningLibraryService';

const panelStyle = {
  background: '#111827',
  color: '#f8fafc',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '16px',
  padding: '1.25rem',
};

const inputStyle = {
  padding: '0.6rem 0.8rem',
  borderRadius: '10px',
  border: '1px solid rgba(255,255,255,0.14)',
  background: '#0f172a',
  color: '#f8fafc',
  fontSize: '0.88rem',
  width: '100%',
  boxSizing: 'border-box',
};

export default function LearningLibraryManagement() {
  const [catalog, setCatalog] = useState(() => getMergedCatalog());
  const [statusMsg, setStatusMsg] = useState('');
  const [tab, setTab] = useState('categories'); // 'categories' | 'videos' | 'books'

  const [catForm, setCatForm] = useState({ name: '', icon: '📚', group: 'Technology', level: 'Intermediate', description: '', skills: '', featured: false });
  const [vidForm, setVidForm] = useState({ categoryId: 'cat-2', title: '', url: '', level: 'Intermediate' });
  const [bookForm, setBookForm] = useState({ category: '', title: '', author: '', description: '', group: 'Technology', level: 'Intermediate' });

  const refresh = (msg) => {
    setCatalog(getMergedCatalog());
    if (msg) setStatusMsg(msg);
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    adminAddCategory(catForm);
    setCatForm({ name: '', icon: '📚', group: 'Technology', level: 'Intermediate', description: '', skills: '', featured: false });
    refresh('Category added to Learning Library.');
  };

  const handleAddVideo = (e) => {
    e.preventDefault();
    if (!vidForm.title.trim() || !vidForm.url.trim()) return;
    if (!/^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(vidForm.url.trim())) {
      setStatusMsg('Please enter a valid YouTube playlist, video, live, or channel URL.');
      return;
    }
    adminAddVideo(vidForm);
    setVidForm({ ...vidForm, title: '', url: '' });
    refresh('YouTube resource added.');
  };

  const handleAddBook = (e) => {
    e.preventDefault();
    if (!bookForm.title.trim() || !bookForm.author.trim() || !bookForm.category.trim()) return;
    adminAddBook(bookForm);
    setBookForm({ category: '', title: '', author: '', description: '', group: 'Technology', level: 'Intermediate' });
    refresh('Textbook added to Digital Textbook Library.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', color: 'var(--text)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)' }}>Learning Library Management</h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.86rem', color: 'var(--muted)' }}>
            Manage all {catalog.categories.length} learning categories, YouTube URLs, featured highlights, and {catalog.books.length} textbooks. Server-side admin permissions enforced on API routes.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.45rem' }}>
          {[
            { key: 'categories', label: `Categories (${catalog.categories.length})` },
            { key: 'videos', label: 'YouTube Links' },
            { key: 'books', label: `Textbooks (${catalog.books.length})` },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              style={{
                padding: '0.5rem 0.9rem',
                borderRadius: '10px',
                border: tab === t.key ? '1px solid #60a5fa' : '1px solid rgba(255,255,255,0.12)',
                background: tab === t.key ? 'linear-gradient(135deg, #2563eb, #7c3aed)' : '#1e293b',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: '0.7rem 1rem', borderRadius: '10px', background: 'rgba(16,185,129,0.16)', border: '1px solid rgba(16,185,129,0.35)', color: '#6ee7b7', fontSize: '0.85rem' }}>
          {statusMsg}
        </div>
      )}

      {tab === 'categories' && (
        <>
          <form onSubmit={handleAddCategory} style={{ ...panelStyle, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.7rem' }}>
            <input style={inputStyle} placeholder="Category name *" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required />
            <input style={inputStyle} placeholder="Icon emoji" value={catForm.icon} onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })} />
            <select style={inputStyle} value={catForm.group} onChange={(e) => setCatForm({ ...catForm, group: e.target.value })}>
              <option value="Technology">Technology</option>
              <option value="Career Skills">Career Skills</option>
            </select>
            <select style={inputStyle} value={catForm.level} onChange={(e) => setCatForm({ ...catForm, level: e.target.value })}>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <input style={{ ...inputStyle, gridColumn: '1 / -1' }} placeholder="Short description" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
            <input style={inputStyle} placeholder="Skills (comma-separated)" value={catForm.skills} onChange={(e) => setCatForm({ ...catForm, skills: e.target.value })} />
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#cbd5e1' }}>
              <input type="checkbox" checked={catForm.featured} onChange={(e) => setCatForm({ ...catForm, featured: e.target.checked })} />
              Featured Category
            </label>
            <button type="submit" style={{ padding: '0.6rem 1rem', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
              + Add Category
            </button>
          </form>

          <div style={{ ...panelStyle, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <th style={{ padding: '0.55rem' }}>#</th>
                  <th style={{ padding: '0.55rem' }}>Category</th>
                  <th style={{ padding: '0.55rem' }}>Track / Level</th>
                  <th style={{ padding: '0.55rem' }}>Videos</th>
                  <th style={{ padding: '0.55rem' }}>Featured</th>
                  <th style={{ padding: '0.55rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {catalog.categories.map((cat) => (
                  <tr key={cat.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.55rem', color: '#94a3b8' }}>{cat.order}</td>
                    <td style={{ padding: '0.55rem', fontWeight: 600 }}>{cat.icon} {cat.name}</td>
                    <td style={{ padding: '0.55rem', color: '#cbd5e1' }}>{cat.group} · {cat.level}</td>
                    <td style={{ padding: '0.55rem', color: (cat.videos || []).length > 0 ? '#6ee7b7' : '#fcd34d' }}>
                      {(cat.videos || []).length > 0 ? cat.videos.length : 'Pending'}
                    </td>
                    <td style={{ padding: '0.55rem' }}>
                      <button
                        type="button"
                        onClick={() => { adminToggleFeatured(cat.id, !cat.featured); refresh(`Updated featured flag for ${cat.name}.`); }}
                        style={{ padding: '0.28rem 0.6rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.16)', background: cat.featured ? 'rgba(245,158,11,0.2)' : 'transparent', color: cat.featured ? '#fcd34d' : '#94a3b8', cursor: 'pointer', fontSize: '0.76rem', fontWeight: 700 }}
                      >
                        {cat.featured ? '★ Featured' : '☆ Mark'}
                      </button>
                    </td>
                    <td style={{ padding: '0.55rem', display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => {
                          const nextPub = cat.isPublished === false;
                          adminTogglePublished('category', cat.id, nextPub);
                          refresh(`${cat.name} is now ${nextPub ? 'Published' : 'Unpublished'}.`);
                        }}
                        style={{ padding: '0.28rem 0.6rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.16)', background: cat.isPublished === false ? 'rgba(245,158,11,0.16)' : 'rgba(16,185,129,0.14)', color: cat.isPublished === false ? '#fcd34d' : '#6ee7b7', cursor: 'pointer', fontSize: '0.76rem', fontWeight: 700 }}
                      >
                        {cat.isPublished === false ? 'Hidden' : 'Published'}
                      </button>
                      <button
                        type="button"
                        onClick={() => { adminDeleteCategory(cat.id); refresh(`Removed category ${cat.name}.`); }}
                        style={{ padding: '0.28rem 0.6rem', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.35)', background: 'rgba(239,68,68,0.12)', color: '#fca5a5', cursor: 'pointer', fontSize: '0.76rem' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'videos' && (
        <>
          <form onSubmit={handleAddVideo} style={{ ...panelStyle, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.7rem' }}>
            <select style={inputStyle} value={vidForm.categoryId} onChange={(e) => setVidForm({ ...vidForm, categoryId: e.target.value })}>
              {catalog.categories.map((c) => (
                <option key={c.id} value={c.id}>#{c.order} {c.name}</option>
              ))}
            </select>
            <input style={inputStyle} placeholder="Video / Playlist title *" value={vidForm.title} onChange={(e) => setVidForm({ ...vidForm, title: e.target.value })} required />
            <input style={inputStyle} placeholder="https://youtube.com/playlist?list=..." value={vidForm.url} onChange={(e) => setVidForm({ ...vidForm, url: e.target.value })} required />
            <select style={inputStyle} value={vidForm.level} onChange={(e) => setVidForm({ ...vidForm, level: e.target.value })}>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <button type="submit" style={{ padding: '0.6rem 1rem', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
              + Add YouTube URL
            </button>
          </form>

          <div style={{ ...panelStyle, display: 'flex', flexDirection: 'column', gap: '0.55rem', maxHeight: '460px', overflowY: 'auto' }}>
            {catalog.categories.flatMap((c) => (c.videos || []).map((v) => ({ ...v, categoryName: c.name }))).map((v) => (
              <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.75rem', borderRadius: '10px', background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{v.title}</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.categoryName} · {v.url}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => {
                      const nextPub = v.isPublished === false;
                      adminTogglePublished('video', v.id, nextPub);
                      refresh(`"${v.title}" is now ${nextPub ? 'Published' : 'Unpublished'}.`);
                    }}
                    style={{ padding: '0.3rem 0.65rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.16)', background: v.isPublished === false ? 'rgba(245,158,11,0.16)' : 'rgba(16,185,129,0.14)', color: v.isPublished === false ? '#fcd34d' : '#6ee7b7', cursor: 'pointer', fontSize: '0.76rem', fontWeight: 700 }}
                  >
                    {v.isPublished === false ? 'Hidden' : 'Published'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { adminDeleteVideo(v.id); refresh(`Deleted video "${v.title}".`); }}
                    style={{ padding: '0.3rem 0.65rem', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.35)', background: 'rgba(239,68,68,0.12)', color: '#fca5a5', cursor: 'pointer', fontSize: '0.76rem' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'books' && (
        <>
          <form onSubmit={handleAddBook} style={{ ...panelStyle, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.7rem' }}>
            <input style={inputStyle} placeholder="Category *" value={bookForm.category} onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })} required />
            <input style={inputStyle} placeholder="Book title *" value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} required />
            <input style={inputStyle} placeholder="Author *" value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} required />
            <select style={inputStyle} value={bookForm.group} onChange={(e) => setBookForm({ ...bookForm, group: e.target.value })}>
              <option value="Technology">Technology</option>
              <option value="Career Skills">Career Skills</option>
            </select>
            <input style={{ ...inputStyle, gridColumn: '1 / -1' }} placeholder="Short description" value={bookForm.description} onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })} />
            <button type="submit" style={{ padding: '0.6rem 1rem', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
              + Add Textbook
            </button>
          </form>

          <div style={{ ...panelStyle, display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '460px', overflowY: 'auto' }}>
            {catalog.books.map((b) => (
              <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.75rem', borderRadius: '10px', background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{b.title}</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{b.author} · {b.category}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => {
                      const nextPub = b.isPublished === false;
                      adminTogglePublished('book', b.id, nextPub);
                      refresh(`"${b.title}" is now ${nextPub ? 'Published' : 'Unpublished'}.`);
                    }}
                    style={{ padding: '0.3rem 0.65rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.16)', background: b.isPublished === false ? 'rgba(245,158,11,0.16)' : 'rgba(16,185,129,0.14)', color: b.isPublished === false ? '#fcd34d' : '#6ee7b7', cursor: 'pointer', fontSize: '0.76rem', fontWeight: 700 }}
                  >
                    {b.isPublished === false ? 'Hidden' : 'Published'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { adminDeleteBook(b.id); refresh(`Deleted textbook "${b.title}".`); }}
                    style={{ padding: '0.3rem 0.65rem', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.35)', background: 'rgba(239,68,68,0.12)', color: '#fca5a5', cursor: 'pointer', fontSize: '0.76rem' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
