import { Router } from 'express';
import { authenticate, authorizeAdmin, authorizeStudent } from '../../middleware/auth.middleware.js';
import { validateBody } from '../../middleware/validation.middleware.js';
import {
  createBookSchema,
  createCategorySchema,
  createVideoSchema,
  saveSelectedTopicsSchema,
  toggleSavedSchema,
  updateCategorySchema,
  updateProgressSchema,
} from './learning.schema.js';
import {
  createBook,
  createCategory,
  createVideo,
  deleteBook,
  deleteCategory,
  deleteVideo,
  getCatalog,
  getMyLearningState,
  saveSelectedTopics,
  toggleSavedResource,
  updateCategory,
  updateLearningProgress,
} from './learning.controller.js';

const router = Router();

// Public catalog overrides (read-only)
router.get('/catalog', getCatalog);

// Authenticated student-only routes (enforced server-side)
router.get('/my-state', authenticate, authorizeStudent, getMyLearningState);
router.put('/my-topics', authenticate, authorizeStudent, validateBody(saveSelectedTopicsSchema), saveSelectedTopics);
router.post('/saved', authenticate, authorizeStudent, validateBody(toggleSavedSchema), toggleSavedResource);
router.post('/progress', authenticate, authorizeStudent, validateBody(updateProgressSchema), updateLearningProgress);

// Admin-only catalog management (enforced server-side)
router.post('/admin/categories', authenticate, authorizeAdmin, validateBody(createCategorySchema), createCategory);
router.patch('/admin/categories/:id', authenticate, authorizeAdmin, validateBody(updateCategorySchema), updateCategory);
router.delete('/admin/categories/:id', authenticate, authorizeAdmin, deleteCategory);

router.post('/admin/videos', authenticate, authorizeAdmin, validateBody(createVideoSchema), createVideo);
router.delete('/admin/videos/:id', authenticate, authorizeAdmin, deleteVideo);

router.post('/admin/books', authenticate, authorizeAdmin, validateBody(createBookSchema), createBook);
router.delete('/admin/books/:id', authenticate, authorizeAdmin, deleteBook);

export { router };
