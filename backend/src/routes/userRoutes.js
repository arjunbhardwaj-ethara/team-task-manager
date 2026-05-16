import express from 'express';
import { getUserById, getUsers, updateProfile } from '../controllers/userController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import { profileValidator, userIdParam } from '../validators/userValidators.js';

const router = express.Router();

router.use(protect);
router.get('/', adminOnly, getUsers);
router.get('/:id', adminOnly, userIdParam, validate, getUserById);
router.put('/profile/me', profileValidator, validate, updateProfile);
router.put('/profile', profileValidator, validate, updateProfile);

export default router;
