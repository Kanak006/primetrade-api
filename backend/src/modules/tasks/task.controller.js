const taskService = require('./task.service');

/**
 * POST /api/v1/tasks
 */
const createTask = async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.body, req.user._id);
    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: {task},
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/tasks
 */
const getAllTasks = async (req, res, next) => {
  try {
    const {status, priority, page, limit} = req.query;
    const result = await taskService.getAllTasks({
      userId: req.user._id,
      role: req.user.role,
      status,
      priority,
      page,
      limit,
    });
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/tasks/:id
 */
const getTaskById = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(
        req.params.id, req.user._id, req.user.role);
    res.status(200).json({
      success: true,
      data: {task},
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/tasks/:id
 */
const updateTask = async (req, res, next) => {
  try {
    const task = await taskService.updateTask(
        req.params.id, req.body, req.user._id, req.user.role);
    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: {task},
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/tasks/:id
 */
const deleteTask = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.params.id, req.user._id, req.user.role);
    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask
};