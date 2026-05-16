import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildPagination, sendPaginated } from '../utils/apiFeatures.js';

export const getUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = buildPagination(req.query);
  const { search = '', role } = req.query;
  const filter = {};

  if (role) filter.role = role;
  if (search) filter.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];

  const query = User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit);
  await sendPaginated(res, query, User.countDocuments(filter), { page, limit });
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const [assignedTasks, projects] = await Promise.all([
    Task.countDocuments({ assignedTo: user._id }),
    Project.countDocuments({ members: user._id })
  ]);

  res.json({ success: true, data: { user, stats: { assignedTasks, projects } } });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  user.name = req.body.name ?? user.name;
  user.avatar = req.body.avatar ?? user.avatar;
  if (req.body.password) user.password = req.body.password;
  await user.save();

  const safeUser = await User.findById(user._id).select('-password');
  res.json({ success: true, user: safeUser });
});
