import Project from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildPagination, sendPaginated } from '../utils/apiFeatures.js';

const projectPopulate = [
  { path: 'members', select: 'name email role avatar' },
  { path: 'createdBy', select: 'name email role avatar' }
];

const ensureProjectAccess = (project, user) => {
  if (user.role === 'Admin') return;
  const isMember = project.members.some((member) => member._id.toString() === user._id.toString());
  if (!isMember) {
    throw Object.assign(new Error('You do not have access to this project'), { statusCode: 403 });
  }
};

export const getProjects = asyncHandler(async (req, res) => {
  const { page, limit, skip } = buildPagination(req.query);
  const { search = '', status } = req.query;
  const filter = {};

  if (req.user.role !== 'Admin') filter.members = req.user._id;
  if (status) filter.status = status;
  if (search) filter.$or = [{ title: new RegExp(search, 'i') }, { description: new RegExp(search, 'i') }];

  const query = Project.find(filter).populate(projectPopulate).sort({ createdAt: -1 }).skip(skip).limit(limit);
  await sendPaginated(res, query, Project.countDocuments(filter), { page, limit });
});

export const createProject = asyncHandler(async (req, res) => {
  const members = [...new Set([...(req.body.members || []), req.user._id.toString()])];
  const memberCount = await User.countDocuments({ _id: { $in: members } });
  if (memberCount !== members.length) {
    res.status(422);
    throw new Error('One or more members do not exist');
  }

  const project = await Project.create({ ...req.body, members, createdBy: req.user._id });
  const populatedProject = await Project.findById(project._id).populate(projectPopulate);
  res.status(201).json({ success: true, data: populatedProject });
});

export const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id).populate(projectPopulate);
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }
  ensureProjectAccess(project, req.user);

  const tasks = await Task.find({ project: project._id })
    .populate('assignedTo', 'name email role avatar')
    .populate('createdBy', 'name email role avatar')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: { project, tasks } });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  const updates = ['title', 'description', 'status', 'members', 'dueDate'];
  updates.forEach((field) => {
    if (req.body[field] !== undefined) project[field] = req.body[field];
  });

  if (!project.members.some((member) => member.toString() === project.createdBy.toString())) {
    project.members.push(project.createdBy);
  }

  await project.save();
  const populatedProject = await Project.findById(project._id).populate(projectPopulate);
  res.json({ success: true, data: populatedProject });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  await Task.deleteMany({ project: project._id });
  await project.deleteOne();
  res.json({ success: true, message: 'Project and related tasks deleted' });
});
