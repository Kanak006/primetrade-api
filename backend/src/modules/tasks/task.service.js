const Task = require('./task.model');

/**
 * Create a new task for a user
 */
const createTask = async (taskData, userId) => {
  const task = await Task.create({...taskData, owner: userId});
  return task;
};

/**
 * Get all tasks (admin sees all, user sees only their own)
 * Supports filtering by status, priority and pagination
 */
const getAllTasks =
    async ({userId, role, status, priority, page = 1, limit = 10}) => {
  const filter = {};

  // Users only see their own tasks; admins see all
  if (role !== 'admin') {
    filter.owner = userId;
  }

  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const skip = (page - 1) * limit;
  const total = await Task.countDocuments(filter);
  const tasks = await Task.find(filter)
                    .populate('owner', 'name email')
                    .sort({createdAt: -1})
                    .skip(skip)
                    .limit(Number(limit));

  return {
    tasks,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single task by ID (owner or admin)
 */
const getTaskById = async (taskId, userId, role) => {
  const task = await Task.findById(taskId).populate('owner', 'name email');

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  // Only admin or task owner can access
  if (role !== 'admin' && task.owner._id.toString() !== userId.toString()) {
    const error = new Error('Access denied. You do not own this task.');
    error.statusCode = 403;
    throw error;
  }

  return task;
};

/**
 * Update a task (owner or admin)
 */
const updateTask = async (taskId, updateData, userId, role) => {
  const task = await Task.findById(taskId);

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  if (role !== 'admin' && task.owner.toString() !== userId.toString()) {
    const error = new Error('Access denied. You do not own this task.');
    error.statusCode = 403;
    throw error;
  }

  const updated = await Task
                      .findByIdAndUpdate(taskId, updateData, {
                        new: true,
                        runValidators: true,
                      })
                      .populate('owner', 'name email');

  return updated;
};

/**
 * Delete a task (owner or admin)
 */
const deleteTask = async (taskId, userId, role) => {
  const task = await Task.findById(taskId);

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  if (role !== 'admin' && task.owner.toString() !== userId.toString()) {
    const error = new Error('Access denied. You do not own this task.');
    error.statusCode = 403;
    throw error;
  }

  await Task.findByIdAndDelete(taskId);
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask
};