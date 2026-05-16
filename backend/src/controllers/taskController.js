import Project from '../models/Project.js';
import Task from '../models/Task.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildPagination, sendPaginated } from '../utils/apiFeatures.js';

const taskPopulate = [
  { path: 'assignedTo', select: 'name email role avatar' },
  { path: 'createdBy', select: 'name email role avatar' },
  { path: 'project', select: 'title status dueDate' },
  { path: 'comments.user', select: 'name email avatar' }
];

const ensureTaskAccess = (task, user) => {
  if (user.role === 'Admin') return;
  if (task.assignedTo._id.toString() !== user._id.toString()) {
    throw Object.assign(new Error('You can only access assigned tasks'), { statusCode: 403 });
  }
};

export const getTasks = asyncHandler(async (req, res) => {
  const { page, limit, skip } = buildPagination(req.query);
  const { search = '', status, priority, project } = req.query;
  const filter = {};

  if (req.user.role !== 'Admin') filter.assignedTo = req.user._id;
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (project) filter.project = project;
  if (search) filter.$or = [{ title: new RegExp(search, 'i') }, { description: new RegExp(search, 'i') }];

  const query = Task.find(filter).populate(taskPopulate).sort({ dueDate: 1 }).skip(skip).limit(limit);
  await sendPaginated(res, query, Task.countDocuments(filter), { page, limit });
});

export const createTask = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.body.project);
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  const assignedTo = req.body.assignedTo;
  if (!project.members.map(String).includes(assignedTo)) {
    project.members.push(assignedTo);
    await project.save();
  }

  const task = await Task.create({ ...req.body, createdBy: req.user._id });
  const populatedTask = await Task.findById(task._id).populate(taskPopulate);
  res.status(201).json({ success: true, data: populatedTask });
});

export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate(taskPopulate);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  ensureTaskAccess(task, req.user);
  res.json({ success: true, data: task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate('assignedTo', 'name email role avatar');
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  if (req.user.role !== 'Admin' && task.assignedTo._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('You can only update your own assigned tasks');
  }

  const adminFields = ['title', 'description', 'assignedTo', 'project', 'priority', 'dueDate'];
  const memberAllowedFields = ['status'];
  const allowedFields = req.user.role === 'Admin' ? [...adminFields, 'status'] : memberAllowedFields;

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) task[field] = req.body[field];
  });

  if (req.body.comment) {
    task.comments.push({ text: req.body.comment, user: req.user._id });
  }

  await task.save();
  const populatedTask = await Task.findById(task._id).populate(taskPopulate);
  res.json({ success: true, data: populatedTask });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }
  await task.deleteOne();
  res.json({ success: true, message: 'Task deleted' });
});
