import jwt from 'jsonwebtoken';
import { User } from '../models/User.model.js';
import { db } from '../config/database.js';

export const login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user by email
    const user = await User.findByEmail(email);

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Verify password
    const isValidPassword = await User.verifyPassword(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Optional: Verify role matches (if role is provided)
    if (role && user.role.toLowerCase() !== role.toLowerCase()) {
      return res.status(403).json({ message: 'Access denied for this role' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Log action
    await db.query(
      'INSERT INTO audit_logs (userId, action, details) VALUES (?, ?, ?)',
      [user.id, 'USER_LOGIN', `User logged in: ${user.email}`]
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    // Log action
    if (req.userId) {
      await db.query(
        'INSERT INTO audit_logs (userId, action, details) VALUES (?, ?, ?)',
        [req.userId, 'USER_LOGOUT', 'User logged out']
      );
    }

    res.json({ message: 'Logout successful' });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};
