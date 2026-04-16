const jwt = require('jsonwebtoken');
const User = require('../../models/user.model');

/**
 * Generate JWT token
 */
const generateToken = (userId) => {
  return jwt.sign({id: userId}, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Register a new user
 */
const registerUser = async ({name, email, password, role}) => {
  const existingUser = await User.findOne({email});
  if (existingUser) {
    const error = new Error('Email already registered');
    error.statusCode = 409;
    throw error;
  }

  const user = await User.create({name, email, password, role});
  const token = generateToken(user._id);

  return {user, token};
};

/**
 * Login user with email + password
 */
const loginUser = async ({email, password}) => {
  // Explicitly select password (it's excluded by default)
  const user = await User.findOne({email}).select('+password');

  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const token = generateToken(user._id);

  // Remove password from response
  user.password = undefined;

  return {user, token};
};

/**
 * Get all users (admin only)
 */
const getAllUsers = async () => {
  return User.find({}).select('-password').sort({createdAt: -1});
};

module.exports = {
  registerUser,
  loginUser,
  getAllUsers
};