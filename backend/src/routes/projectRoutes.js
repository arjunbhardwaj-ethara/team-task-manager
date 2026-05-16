import express from 'express';
import { createProject, deleteProject, getProjectById, getProjects, updateProject } from '../controllers/projectController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import { mongoIdParam, projectValidator } from '../validators/projectValidators.js';

const router = express.Router();

router.use(protect);
router.route('/').get(getProjects).post(adminOnly, projectValidator, validate, createProject);
router
  .route('/:id')
  .get(mongoIdParam, validate, getProjectById)
  .put(adminOnly, mongoIdParam, projectValidator, validate, updateProject)
  .delete(adminOnly, mongoIdParam, validate, deleteProject);

export default router;
