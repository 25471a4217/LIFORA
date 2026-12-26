import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';

interface LearningCategory {
  id: string;
  name: string;
  icon: string;
  group: 'Technology' | 'Career Skills';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  skills: string[];
  featured: boolean;
  videos: LearningVideo[];
  updatedAt: string;
}

interface LearningVideo {
  id: string;
  categoryId: string;
  title: string;
  url: string;
  kind: 'video' | 'playlist' | 'live' | 'channel';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  createdAt: string;
}

interface LearningBook {
  id: string;
  category: string;
  title: string;
  author: string;
  description: string;
  group: 'Technology' | 'Career Skills';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  publisherUrl?: string;
  createdAt: string;
}

interface SavedRecord {
  userId: string;
  resourceType: 'category' | 'video' | 'book';
  resourceId: string;
  createdAt: string;
}

interface ProgressRecord {
  userId: string;
  resourceType: 'video' | 'book';
  resourceId: string;
  status: 'in_progress' | 'reading' | 'completed';
  trackedSeconds: number;
  lastAccessedAt: string;
  completedAt: string | null;
}

// Note: Swap these Maps for Turso/libSQL queries using backend/migrations/turso_learning_library.sql
// when @libsql/client and TURSO_DATABASE_URL are configured in production.
const customCategories = new Map<string, LearningCategory>();
const customVideos = new Map<string, LearningVideo>();
const customBooks = new Map<string, LearningBook>();
const savedResources = new Map<string, SavedRecord>();
const progressRecords = new Map<string, ProgressRecord>();
const studentSelectedTopics = new Map<string, string[]>();

function getUserId(req: Request): string {
  const user = (req as Request & { user?: { id?: string; userId?: string; sub?: string } }).user;
  return user?.id || user?.userId || user?.sub || '';
}

function detectYouTubeKind(url: string): 'video' | 'playlist' | 'live' | 'channel' {
  if (/\/playlist\b/i.test(url) && /[?&]list=/i.test(url)) return 'playlist';
  if (/\/live\//i.test(url)) return 'live';
  if (/\/(@|channel\/|c\/)/i.test(url)) return 'channel';
  return 'video';
}

export async function getCatalog(_req: Request, res: Response) {
  return res.json({
    categories: Array.from(customCategories.values()),
    videos: Array.from(customVideos.values()),
    books: Array.from(customBooks.values()),
  });
}

export async function getMyLearningState(req: Request, res: Response) {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Authentication required' });

  const saved = Array.from(savedResources.values()).filter((r) => r.userId === userId);
  const progress = Array.from(progressRecords.values()).filter((r) => r.userId === userId);
  const totalTrackedSeconds = progress.reduce((sum, p) => sum + (p.trackedSeconds || 0), 0);
  const selectedTopicIds = studentSelectedTopics.get(userId) || [];

  return res.json({ saved, progress, totalTrackedSeconds, selectedTopicIds });
}

export async function saveSelectedTopics(req: Request, res: Response) {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Authentication required' });

  const uniqueTopicIds = Array.from(new Set((req.body.topicIds || []).map(String)));
  studentSelectedTopics.set(userId, uniqueTopicIds);
  return res.json({ ok: true, selectedTopicIds: uniqueTopicIds });
}

export async function toggleSavedResource(req: Request, res: Response) {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Authentication required' });

  const { resourceType, resourceId, saved } = req.body;
  const key = `${userId}:${resourceType}:${resourceId}`;

  if (saved) {
    savedResources.set(key, {
      userId,
      resourceType,
      resourceId,
      createdAt: new Date().toISOString(),
    });
  } else {
    savedResources.delete(key);
  }

  return res.json({ ok: true, resourceType, resourceId, saved });
}

export async function updateLearningProgress(req: Request, res: Response) {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Authentication required' });

  const { resourceType, resourceId, status, trackedSeconds } = req.body;
  const key = `${userId}:${resourceType}:${resourceId}`;
  const existing = progressRecords.get(key);
  const now = new Date().toISOString();

  const updated: ProgressRecord = {
    userId,
    resourceType,
    resourceId,
    status,
    trackedSeconds: (existing?.trackedSeconds || 0) + (Number(trackedSeconds) || 0),
    lastAccessedAt: now,
    completedAt: status === 'completed' ? (existing?.completedAt || now) : null,
  };

  progressRecords.set(key, updated);
  return res.json({ ok: true, progress: updated });
}

export async function createCategory(req: Request, res: Response) {
  const id = req.body.id || `cat-custom-${randomUUID().slice(0, 8)}`;
  const record: LearningCategory = {
    id,
    name: req.body.name,
    icon: req.body.icon || '📚',
    group: req.body.group || 'Technology',
    level: req.body.level || 'Intermediate',
    description: req.body.description || '',
    skills: req.body.skills || [],
    featured: Boolean(req.body.featured),
    videos: [],
    updatedAt: new Date().toISOString(),
  };
  customCategories.set(id, record);
  return res.status(201).json(record);
}

export async function updateCategory(req: Request, res: Response) {
  const id = String(req.params.id);
  const existing = customCategories.get(id);
  const updated: LearningCategory = {
    id,
    name: req.body.name ?? existing?.name ?? id,
    icon: req.body.icon ?? existing?.icon ?? '📚',
    group: req.body.group ?? existing?.group ?? 'Technology',
    level: req.body.level ?? existing?.level ?? 'Intermediate',
    description: req.body.description ?? existing?.description ?? '',
    skills: req.body.skills ?? existing?.skills ?? [],
    featured: req.body.featured ?? existing?.featured ?? false,
    videos: existing?.videos ?? [],
    updatedAt: new Date().toISOString(),
  };
  customCategories.set(id, updated);
  return res.json(updated);
}

export async function deleteCategory(req: Request, res: Response) {
  const id = String(req.params.id);
  customCategories.delete(id);
  for (const [vidId, vid] of customVideos.entries()) {
    if (vid.categoryId === id) customVideos.delete(vidId);
  }
  return res.json({ ok: true, deletedId: id });
}

export async function createVideo(req: Request, res: Response) {
  const id = req.body.id || `vid-custom-${randomUUID().slice(0, 8)}`;
  const record: LearningVideo = {
    id,
    categoryId: req.body.categoryId,
    title: req.body.title,
    url: req.body.url,
    kind: req.body.kind || detectYouTubeKind(req.body.url),
    level: req.body.level || 'Intermediate',
    createdAt: new Date().toISOString(),
  };
  customVideos.set(id, record);
  return res.status(201).json(record);
}

export async function deleteVideo(req: Request, res: Response) {
  const id = String(req.params.id);
  customVideos.delete(id);
  return res.json({ ok: true, deletedId: id });
}

export async function createBook(req: Request, res: Response) {
  const id = req.body.id || `book-custom-${randomUUID().slice(0, 8)}`;
  const record: LearningBook = {
    id,
    category: req.body.category,
    title: req.body.title,
    author: req.body.author,
    description: req.body.description || '',
    group: req.body.group || 'Technology',
    level: req.body.level || 'Intermediate',
    publisherUrl: req.body.publisherUrl,
    createdAt: new Date().toISOString(),
  };
  customBooks.set(id, record);
  return res.status(201).json(record);
}

export async function deleteBook(req: Request, res: Response) {
  const id = String(req.params.id);
  customBooks.delete(id);
  return res.json({ ok: true, deletedId: id });
}
