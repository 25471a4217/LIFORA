import { z } from 'zod';

export const createCategorySchema = z.object({
  id: z.string().min(1).max(80).optional(),
  name: z.string().min(2).max(160),
  icon: z.string().min(1).max(16).default('📚'),
  group: z.enum(['Technology', 'Career Skills']).default('Technology'),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']).default('Intermediate'),
  description: z.string().max(600).default(''),
  skills: z.array(z.string().max(60)).max(12).default([]),
  featured: z.boolean().default(false),
});

export const updateCategorySchema = createCategorySchema.partial();

export const createVideoSchema = z.object({
  id: z.string().min(1).max(100).optional(),
  categoryId: z.string().min(1).max(80),
  title: z.string().min(2).max(200),
  url: z.string().url().refine(
    (u) => /^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(u),
    { message: 'URL must be a valid YouTube link' }
  ),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']).default('Intermediate'),
  kind: z.enum(['video', 'playlist', 'live', 'channel']).optional(),
});

export const createBookSchema = z.object({
  id: z.string().min(1).max(100).optional(),
  category: z.string().min(2).max(160),
  title: z.string().min(2).max(200),
  author: z.string().min(2).max(160),
  description: z.string().max(600).default(''),
  group: z.enum(['Technology', 'Career Skills']).default('Technology'),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']).default('Intermediate'),
  publisherUrl: z.string().url().optional(),
});

export const toggleSavedSchema = z.object({
  resourceType: z.enum(['category', 'video', 'book']),
  resourceId: z.string().min(1).max(120),
  saved: z.boolean(),
});

export const updateProgressSchema = z.object({
  resourceType: z.enum(['video', 'book']),
  resourceId: z.string().min(1).max(120),
  status: z.enum(['in_progress', 'reading', 'completed']),
  trackedSeconds: z.number().int().min(0).max(86400).default(0),
});

export const saveSelectedTopicsSchema = z.object({
  topicIds: z.array(z.string().min(1).max(80)).max(50),
});
