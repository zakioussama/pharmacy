import { db } from '../config/database.js';

export const checkIn = async (req, res, next) => {
  try {
    const userId = req.userId;
    const userRole = req.user.role.toLowerCase();

    // Only staff can check in
    if (userRole === 'patient') {
      return res.status(403).json({ message: 'Patients cannot check in' });
    }

    // Check if already checked in today
    const today = new Date().toISOString().split('T')[0];
    const [existing] = await db.query(
      `SELECT * FROM attendance 
       WHERE userId = ? AND DATE(timestamp) = ? AND type = 'check-in'
       ORDER BY timestamp DESC LIMIT 1`,
      [userId, today]
    );

    if (existing.length > 0) {
      // Check if already checked out
      const [checkOut] = await db.query(
        `SELECT * FROM attendance 
         WHERE userId = ? AND DATE(timestamp) = ? AND type = 'check-out'
         AND timestamp > ?
         ORDER BY timestamp DESC LIMIT 1`,
        [userId, today, existing[0].timestamp]
      );

      if (checkOut.length === 0) {
        return res.status(400).json({ message: 'Already checked in. Please check out first.' });
      }
    }

    await db.query(
      'INSERT INTO attendance (userId, type) VALUES (?, ?)',
      [userId, 'check-in']
    );

    // Log action
    await db.query(
      'INSERT INTO audit_logs (userId, action, details) VALUES (?, ?, ?)',
      [userId, 'ATTENDANCE_CHECK_IN', 'User checked in']
    );

    res.json({ message: 'Checked in successfully', type: 'check-in', timestamp: new Date() });
  } catch (error) {
    next(error);
  }
};

export const checkOut = async (req, res, next) => {
  try {
    const userId = req.userId;
    const userRole = req.user.role.toLowerCase();

    // Only staff can check out
    if (userRole === 'patient') {
      return res.status(403).json({ message: 'Patients cannot check out' });
    }

    // Check if checked in today
    const today = new Date().toISOString().split('T')[0];
    const [checkIn] = await db.query(
      `SELECT * FROM attendance 
       WHERE userId = ? AND DATE(timestamp) = ? AND type = 'check-in'
       ORDER BY timestamp DESC LIMIT 1`,
      [userId, today]
    );

    if (checkIn.length === 0) {
      return res.status(400).json({ message: 'Not checked in. Please check in first.' });
    }

    // Check if already checked out
    const [existing] = await db.query(
      `SELECT * FROM attendance 
       WHERE userId = ? AND DATE(timestamp) = ? AND type = 'check-out'
       AND timestamp > ?
       ORDER BY timestamp DESC LIMIT 1`,
      [userId, today, checkIn[0].timestamp]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: 'Already checked out' });
    }

    await db.query(
      'INSERT INTO attendance (userId, type) VALUES (?, ?)',
      [userId, 'check-out']
    );

    // Log action
    await db.query(
      'INSERT INTO audit_logs (userId, action, details) VALUES (?, ?, ?)',
      [userId, 'ATTENDANCE_CHECK_OUT', 'User checked out']
    );

    res.json({ message: 'Checked out successfully', type: 'check-out', timestamp: new Date() });
  } catch (error) {
    next(error);
  }
};

export const getAttendanceStatus = async (req, res, next) => {
  try {
    const userId = req.userId;
    const today = new Date().toISOString().split('T')[0];

    // Get latest check-in
    const [checkIns] = await db.query(
      `SELECT * FROM attendance 
       WHERE userId = ? AND DATE(timestamp) = ? AND type = 'check-in'
       ORDER BY timestamp DESC LIMIT 1`,
      [userId, today]
    );

    if (checkIns.length === 0) {
      return res.json({ checkedIn: false });
    }

    // Check if checked out after the check-in
    const [checkOuts] = await db.query(
      `SELECT * FROM attendance 
       WHERE userId = ? AND DATE(timestamp) = ? AND type = 'check-out'
       AND timestamp > ?
       ORDER BY timestamp DESC LIMIT 1`,
      [userId, today, checkIns[0].timestamp]
    );

    res.json({
      checkedIn: checkOuts.length === 0,
      lastCheckIn: checkIns[0].timestamp,
      lastCheckOut: checkOuts.length > 0 ? checkOuts[0].timestamp : null
    });
  } catch (error) {
    next(error);
  }
};

export const logAction = async (req, res, next) => {
  try {
    const { action, details } = req.body;
    const userId = req.userId;

    if (!action) {
      return res.status(400).json({ message: 'Action is required' });
    }

    await db.query(
      'INSERT INTO audit_logs (userId, action, details) VALUES (?, ?, ?)',
      [userId, action, details || null]
    );

    res.json({ message: 'Action logged successfully' });
  } catch (error) {
    next(error);
  }
};
