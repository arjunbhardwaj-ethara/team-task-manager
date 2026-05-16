import Project from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const userFilter = req.user.role === 'Admin' ? {} : { assignedTo: req.user._id };
  const projectFilter = req.user.role === 'Admin' ? {} : { members: req.user._id };
  const today = new Date();

  const [totalProjects, totalTasks, completedTasks, pendingTasks, overdueTasks, teamMembers, recentTasks, recentProjects, tasksByStatus, tasksByPriority, monthlyTasks] =
    await Promise.all([
      Project.countDocuments(projectFilter),
      Task.countDocuments(userFilter),
      Task.countDocuments({ ...userFilter, status: 'Completed' }),
      Task.countDocuments({ ...userFilter, status: { $in: ['Todo', 'In Progress'] } }),
      Task.countDocuments({ ...userFilter, status: { $ne: 'Completed' }, dueDate: { $lt: today } }),
      User.countDocuments({ role: 'Member' }),
      Task.find(userFilter).populate('assignedTo', 'name avatar').populate('project', 'title').sort({ updatedAt: -1 }).limit(6),
      Project.find(projectFilter).sort({ updatedAt: -1 }).limit(4),
      Task.aggregate([{ $match: userFilter }, { $group: { _id: '$status', value: { $sum: 1 } } }]),
      Task.aggregate([{ $match: userFilter }, { $group: { _id: '$priority', value: { $sum: 1 } } }]),
      Task.aggregate([
        { $match: userFilter },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, tasks: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } } } },
        { $sort: { _id: 1 } },
        { $limit: 12 }
      ])
    ]);

  res.json({
    success: true,
    data: {
      cards: { totalProjects, totalTasks, completedTasks, pendingTasks, overdueTasks, teamMembers },
      charts: {
        status: tasksByStatus.map((item) => ({ name: item._id, value: item.value })),
        priority: tasksByPriority.map((item) => ({ name: item._id, value: item.value })),
        monthly: monthlyTasks.map((item) => ({ month: item._id, tasks: item.tasks, completed: item.completed }))
      },
      recentActivity: [
        ...recentTasks.map((task) => ({ type: 'task', id: task._id, title: task.title, status: task.status, updatedAt: task.updatedAt })),
        ...recentProjects.map((project) => ({ type: 'project', id: project._id, title: project.title, status: project.status, updatedAt: project.updatedAt }))
      ].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 8)
    }
  });
});
