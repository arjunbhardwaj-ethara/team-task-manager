import express from 'express';
import { createTask, deleteTask, getTaskById, getTasks, updateTask } from '../controllers/taskController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import { taskIdParam, taskUpdateValidator, taskValidator } from '../validators/taskValidators.js';

const router = express.Router();

router.use(protect);
router.route('/').get(getTasks).post(adminOnly, taskValidator, validate, createTask);
router
  .route('/:id')
  .get(taskIdParam, validate, getTaskById)
  .put(taskIdParam, taskUpdateValidator, validate, updateTask)
  .delete(adminOnly, taskIdParam, validate, deleteTask);

export default router;
