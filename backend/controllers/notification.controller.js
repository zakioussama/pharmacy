import { db } from '../config/database.js';

export const getAllNotifications = async (req, res, next) => {
  try {
    const userId = req.userId;

    const [notifications] = await db.query(
      `SELECT * FROM notifications 
       WHERE userId = ? 
       ORDER BY createdAt DESC 
       LIMIT 100`,
      [userId]
    );

    res.json(notifications.map(row => ({
      id: row.id,
      userId: row.userId,
      type: row.type,
      message: row.message,
      read: Boolean(row.read),
      createdAt: row.createdAt
    })));
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    // Verify notification belongs to user
    const [notifications] = await db.query(
      'SELECT * FROM notifications WHERE id = ? AND userId = ?',
      [id, userId]
    );

    if (notifications.length === 0) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    await db.query(
      'UPDATE notifications SET read = TRUE WHERE id = ?',
      [id]
    );

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    next(error);
  }
};

export const markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.userId;

    await db.query(
      'UPDATE notifications SET read = TRUE WHERE userId = ? AND read = FALSE',
      [userId]
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

export const getUnreadCount = async (req, res, next) => {
  try {
    const userId = req.userId;

    const [result] = await db.query(
      'SELECT COUNT(*) as count FROM notifications WHERE userId = ? AND read = FALSE',
      [userId]
    );

    res.json({ count: result[0].count || 0 });
  } catch (error) {
    next(error);
  }
};
