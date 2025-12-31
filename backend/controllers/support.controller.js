import { db } from '../config/database.js';

export const getAllTickets = async (req, res, next) => {
  try {
    const { status, role } = req.query;
    const userId = req.userId;
    const userRole = req.user.role.toLowerCase();

    let query = `
      SELECT 
        t.*,
        u1.name as patientName,
        u2.name as doctorName,
        u3.name as assigneeName
      FROM tickets t
      LEFT JOIN users u1 ON t.patientId = u1.id
      LEFT JOIN users u2 ON t.doctorId = u2.id
      LEFT JOIN users u3 ON t.assigneeId = u3.id
      WHERE 1=1
    `;
    const params = [];

    // Role-based filtering
    if (userRole === 'doctor') {
      query += ' AND (t.doctorId = ? OR t.assigneeId = ?)';
      params.push(userId, userId);
    } else if (userRole === 'pharmacist') {
      query += ' AND t.assigneeId = ?';
      params.push(userId);
    }

    if (status) {
      query += ' AND t.status = ?';
      params.push(status);
    }

    query += ' ORDER BY t.createdAt DESC';

    const [tickets] = await db.query(query, params);

    res.json(tickets.map(row => ({
      id: row.id,
      patientId: row.patientId,
      patientName: row.patientName,
      doctorId: row.doctorId,
      doctorName: row.doctorName,
      title: row.title,
      description: row.description,
      priority: row.priority,
      status: row.status,
      assigneeId: row.assigneeId,
      assigneeName: row.assigneeName,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    })));
  } catch (error) {
    next(error);
  }
};

export const getTicketById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const userRole = req.user.role.toLowerCase();

    const [tickets] = await db.query(
      `SELECT 
        t.*,
        u1.name as patientName,
        u2.name as doctorName,
        u3.name as assigneeName
       FROM tickets t
       LEFT JOIN users u1 ON t.patientId = u1.id
       LEFT JOIN users u2 ON t.doctorId = u2.id
       LEFT JOIN users u3 ON t.assigneeId = u3.id
       WHERE t.id = ?`,
      [id]
    );

    if (tickets.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const ticket = tickets[0];

    // Role-based access control
    if (userRole === 'doctor' && ticket.doctorId !== userId && ticket.assigneeId !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (userRole === 'pharmacist' && ticket.assigneeId !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      id: ticket.id,
      patientId: ticket.patientId,
      patientName: ticket.patientName,
      doctorId: ticket.doctorId,
      doctorName: ticket.doctorName,
      title: ticket.title,
      description: ticket.description,
      priority: ticket.priority,
      status: ticket.status,
      assigneeId: ticket.assigneeId,
      assigneeName: ticket.assigneeName,
      createdAt: ticket.createdAt,
      updatedAt: ticket.updatedAt
    });
  } catch (error) {
    next(error);
  }
};

export const createTicket = async (req, res, next) => {
  try {
    const { title, description, priority = 'medium', assigneeId } = req.body;
    const userId = req.userId;
    const userRole = req.user.role.toLowerCase();

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    // Only doctors can create tickets
    if (userRole !== 'doctor') {
      return res.status(403).json({ message: 'Only doctors can create tickets' });
    }

    const [result] = await db.query(
      `INSERT INTO tickets (doctorId, title, description, priority, assigneeId, status)
       VALUES (?, ?, ?, ?, ?, 'open')`,
      [userId, title, description, priority, assigneeId || null]
    );

    // Log action
    await db.query(
      'INSERT INTO audit_logs (userId, action, details, entityType, entityId) VALUES (?, ?, ?, ?, ?)',
      [userId, 'TICKET_CREATED', `Ticket created: ${title}`, 'ticket', result.insertId]
    );

    // Create notification for assignee if assigned
    if (assigneeId) {
      await db.query(
        'INSERT INTO notifications (userId, type, message) VALUES (?, ?, ?)',
        [assigneeId, 'ticket_assignment', `New ticket assigned: ${title}`]
      );
    }

    // Get created ticket
    const [created] = await db.query(
      `SELECT t.*, u.name as doctorName 
       FROM tickets t
       LEFT JOIN users u ON t.doctorId = u.id
       WHERE t.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      id: created[0].id,
      doctorId: created[0].doctorId,
      doctorName: created[0].doctorName,
      title: created[0].title,
      description: created[0].description,
      priority: created[0].priority,
      status: created[0].status,
      assigneeId: created[0].assigneeId
    });
  } catch (error) {
    next(error);
  }
};

export const assignTicket = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { assigneeId } = req.body;
    const userId = req.userId;

    if (!assigneeId) {
      return res.status(400).json({ message: 'Assignee ID is required' });
    }

    // Check if ticket exists
    const [tickets] = await db.query('SELECT * FROM tickets WHERE id = ?', [id]);
    if (tickets.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    await db.query(
      'UPDATE tickets SET assigneeId = ?, status = ? WHERE id = ?',
      [assigneeId, 'assigned', id]
    );

    // Create notification
    await db.query(
      'INSERT INTO notifications (userId, type, message) VALUES (?, ?, ?)',
      [assigneeId, 'ticket_assignment', `Ticket #${id} assigned to you`]
    );

    // Log action
    await db.query(
      'INSERT INTO audit_logs (userId, action, details, entityType, entityId) VALUES (?, ?, ?, ?, ?)',
      [userId, 'TICKET_ASSIGNED', `Ticket ${id} assigned to ${assigneeId}`, 'ticket', id]
    );

    // Get updated ticket
    const [updated] = await db.query(
      `SELECT t.*, u.name as assigneeName 
       FROM tickets t
       LEFT JOIN users u ON t.assigneeId = u.id
       WHERE t.id = ?`,
      [id]
    );

    res.json({
      id: updated[0].id,
      assigneeId: updated[0].assigneeId,
      assigneeName: updated[0].assigneeName,
      status: updated[0].status
    });
  } catch (error) {
    next(error);
  }
};

export const resolveTicket = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    // Check if ticket exists
    const [tickets] = await db.query('SELECT * FROM tickets WHERE id = ?', [id]);
    if (tickets.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    await db.query(
      'UPDATE tickets SET status = ? WHERE id = ?',
      ['resolved', id]
    );

    // Log action
    await db.query(
      'INSERT INTO audit_logs (userId, action, details, entityType, entityId) VALUES (?, ?, ?, ?, ?)',
      [userId, 'TICKET_RESOLVED', `Ticket ${id} resolved`, 'ticket', id]
    );

    // Get updated ticket
    const [updated] = await db.query('SELECT * FROM tickets WHERE id = ?', [id]);

    res.json({
      id: updated[0].id,
      status: updated[0].status
    });
  } catch (error) {
    next(error);
  }
};

export const updateTicket = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const userId = req.userId;

    // Check if ticket exists
    const [existing] = await db.query('SELECT * FROM tickets WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const fields = [];
    const values = [];

    if (updates.status) fields.push('status = ?'), values.push(updates.status);
    if (updates.priority) fields.push('priority = ?'), values.push(updates.priority);
    if (updates.title) fields.push('title = ?'), values.push(updates.title);
    if (updates.description) fields.push('description = ?'), values.push(updates.description);

    if (fields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    values.push(id);
    await db.query(
      `UPDATE tickets SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    // Log action
    await db.query(
      'INSERT INTO audit_logs (userId, action, details, entityType, entityId) VALUES (?, ?, ?, ?, ?)',
      [userId, 'TICKET_UPDATED', `Ticket ${id} updated`, 'ticket', id]
    );

    // Get updated ticket
    const [updated] = await db.query('SELECT * FROM tickets WHERE id = ?', [id]);

    res.json({
      id: updated[0].id,
      title: updated[0].title,
      description: updated[0].description,
      priority: updated[0].priority,
      status: updated[0].status
    });
  } catch (error) {
    next(error);
  }
};
