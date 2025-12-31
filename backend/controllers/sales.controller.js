import { db } from '../config/database.js';

export const getAllSales = async (req, res, next) => {
  try {
    const { status, patientId, limit = 100, offset = 0 } = req.query;
    const userId = req.userId;
    const userRole = req.user.role.toLowerCase();

    let query = `
      SELECT 
        p.*,
        u1.name as patientName,
        u2.name as doctorName
      FROM prescriptions p
      LEFT JOIN users u1 ON p.patientId = u1.id
      LEFT JOIN users u2 ON p.doctorId = u2.id
      WHERE 1=1
    `;
    const params = [];

    // Role-based filtering
    if (userRole === 'doctor') {
      query += ' AND p.doctorId = ?';
      params.push(userId);
    } else if (userRole === 'patient') {
      query += ' AND p.patientId = ?';
      params.push(userId);
    }

    if (status) {
      query += ' AND p.status = ?';
      params.push(status);
    }

    if (patientId) {
      query += ' AND p.patientId = ?';
      params.push(patientId);
    }

    query += ' ORDER BY p.createdAt DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [prescriptions] = await db.query(query, params);

    res.json(prescriptions.map(row => ({
      id: row.id,
      patientId: row.patientId,
      patientName: row.patientName,
      doctorId: row.doctorId,
      doctorName: row.doctorName,
      medicationName: row.medicationName,
      medicationId: row.medicationId,
      dosage: row.dosage,
      frequency: row.frequency,
      duration: row.duration,
      quantity: row.quantity,
      instructions: row.instructions,
      totalPrice: parseFloat(row.totalPrice),
      status: row.status,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    })));
  } catch (error) {
    next(error);
  }
};

export const getSaleById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const userRole = req.user.role.toLowerCase();

    const [prescriptions] = await db.query(
      `SELECT 
        p.*,
        u1.name as patientName,
        u2.name as doctorName
       FROM prescriptions p
       LEFT JOIN users u1 ON p.patientId = u1.id
       LEFT JOIN users u2 ON p.doctorId = u2.id
       WHERE p.id = ?`,
      [id]
    );

    if (prescriptions.length === 0) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    const prescription = prescriptions[0];

    // Role-based access control
    if (userRole === 'doctor' && prescription.doctorId !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (userRole === 'patient' && prescription.patientId !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      id: prescription.id,
      patientId: prescription.patientId,
      patientName: prescription.patientName,
      doctorId: prescription.doctorId,
      doctorName: prescription.doctorName,
      medicationName: prescription.medicationName,
      medicationId: prescription.medicationId,
      dosage: prescription.dosage,
      frequency: prescription.frequency,
      duration: prescription.duration,
      quantity: prescription.quantity,
      instructions: prescription.instructions,
      totalPrice: parseFloat(prescription.totalPrice),
      status: prescription.status,
      createdAt: prescription.createdAt,
      updatedAt: prescription.updatedAt
    });
  } catch (error) {
    next(error);
  }
};

export const createSale = async (req, res, next) => {
  try {
    const {
      patientId,
      medicationId,
      medicationName,
      dosage,
      frequency,
      duration,
      quantity,
      instructions,
      price
    } = req.body;

    const doctorId = req.userId;
    const userRole = req.user.role.toLowerCase();

    if (userRole !== 'doctor') {
      return res.status(403).json({ message: 'Only doctors can create prescriptions' });
    }

    // Validate required fields
    if (!patientId || !medicationName || !dosage || !frequency || !duration || !quantity) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const totalPrice = (price || 0) * quantity;

    const [result] = await db.query(
      `INSERT INTO prescriptions 
      (patientId, doctorId, medicationId, medicationName, dosage, frequency, duration, quantity, instructions, totalPrice, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [patientId, doctorId, medicationId, medicationName, dosage, frequency, duration, quantity, instructions || null, totalPrice]
    );

    // Log action
    await db.query(
      'INSERT INTO audit_logs (userId, action, details, entityType, entityId) VALUES (?, ?, ?, ?, ?)',
      [doctorId, 'PRESCRIPTION_CREATED', `Prescription created for patient ${patientId}`, 'prescription', result.insertId]
    );

    // Get created prescription
    const [created] = await db.query(
      `SELECT p.*, u.name as patientName 
       FROM prescriptions p
       LEFT JOIN users u ON p.patientId = u.id
       WHERE p.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      id: created[0].id,
      patientId: created[0].patientId,
      patientName: created[0].patientName,
      doctorId: created[0].doctorId,
      medicationName: created[0].medicationName,
      dosage: created[0].dosage,
      frequency: created[0].frequency,
      duration: created[0].duration,
      quantity: created[0].quantity,
      instructions: created[0].instructions,
      totalPrice: parseFloat(created[0].totalPrice),
      status: created[0].status
    });
  } catch (error) {
    next(error);
  }
};

export const updateSale = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const userId = req.userId;

    // Check if prescription exists
    const [existing] = await db.query('SELECT * FROM prescriptions WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    const fields = [];
    const values = [];

    if (updates.status) fields.push('status = ?'), values.push(updates.status);
    if (updates.instructions) fields.push('instructions = ?'), values.push(updates.instructions);
    if (updates.dosage) fields.push('dosage = ?'), values.push(updates.dosage);
    if (updates.frequency) fields.push('frequency = ?'), values.push(updates.frequency);
    if (updates.duration) fields.push('duration = ?'), values.push(updates.duration);
    if (updates.quantity) fields.push('quantity = ?'), values.push(updates.quantity);

    if (fields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    values.push(id);
    await db.query(
      `UPDATE prescriptions SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    // Log action
    await db.query(
      'INSERT INTO audit_logs (userId, action, details, entityType, entityId) VALUES (?, ?, ?, ?, ?)',
      [userId, 'PRESCRIPTION_UPDATED', `Prescription ${id} updated`, 'prescription', id]
    );

    // Get updated prescription
    const [updated] = await db.query(
      `SELECT p.*, u.name as patientName 
       FROM prescriptions p
       LEFT JOIN users u ON p.patientId = u.id
       WHERE p.id = ?`,
      [id]
    );

    res.json({
      id: updated[0].id,
      patientId: updated[0].patientId,
      patientName: updated[0].patientName,
      medicationName: updated[0].medicationName,
      dosage: updated[0].dosage,
      frequency: updated[0].frequency,
      duration: updated[0].duration,
      quantity: updated[0].quantity,
      instructions: updated[0].instructions,
      totalPrice: parseFloat(updated[0].totalPrice),
      status: updated[0].status
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSale = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    // Check if prescription exists
    const [existing] = await db.query('SELECT * FROM prescriptions WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    // Only cancel, don't delete (for audit trail)
    await db.query('UPDATE prescriptions SET status = ? WHERE id = ?', ['cancelled', id]);

    // Log action
    await db.query(
      'INSERT INTO audit_logs (userId, action, details, entityType, entityId) VALUES (?, ?, ?, ?, ?)',
      [userId, 'PRESCRIPTION_CANCELLED', `Prescription ${id} cancelled`, 'prescription', id]
    );

    res.json({ message: 'Prescription cancelled successfully' });
  } catch (error) {
    next(error);
  }
};

export const getSalesAttributes = async (req, res, next) => {
  try {
    const [attributes] = await db.query('SELECT * FROM sales_attributes WHERE available = TRUE ORDER BY medicationName, dosage');

    // Also get inventory items as medication options
    const [inventory] = await db.query(
      'SELECT id, name, dosage, variant, price FROM inventory WHERE quantity > 0 ORDER BY name'
    );

    res.json({
      medications: inventory.map(item => ({
        id: item.id,
        name: item.name,
        variant: item.variant || 'Standard',
        dosage: item.dosage,
        price: parseFloat(item.price)
      })),
      attributes: attributes.map(attr => ({
        id: attr.id,
        medicationName: attr.medicationName,
        variant: attr.variant,
        dosage: attr.dosage,
        price: parseFloat(attr.price)
      }))
    });
  } catch (error) {
    next(error);
  }
};
