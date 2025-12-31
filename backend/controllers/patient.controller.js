import { db } from '../config/database.js';

export const getAllPatients = async (req, res, next) => {
  try {
    const { search, limit = 100, offset = 0 } = req.query;
    const userRole = req.user.role.toLowerCase();

    // Only doctors and admins can list all patients
    if (userRole !== 'doctor' && userRole !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    let query = `
      SELECT id, name, email, role, createdAt 
      FROM users 
      WHERE role = 'patient'
    `;
    const params = [];

    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY name ASC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [patients] = await db.query(query, params);

    res.json(patients.map(row => ({
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      createdAt: row.createdAt
    })));
  } catch (error) {
    next(error);
  }
};

export const getPatientById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const userRole = req.user.role.toLowerCase();

    // Patients can only view their own data
    if (userRole === 'patient' && parseInt(id) !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const [users] = await db.query(
      'SELECT id, name, email, role, createdAt FROM users WHERE id = ? AND role = ?',
      [id, 'patient']
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json({
      id: users[0].id,
      name: users[0].name,
      email: users[0].email,
      role: users[0].role,
      createdAt: users[0].createdAt
    });
  } catch (error) {
    next(error);
  }
};

export const getMedicalHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const userRole = req.user.role.toLowerCase();

    // Patients can only view their own history
    if (userRole === 'patient' && parseInt(id) !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get medical records
    const [records] = await db.query(
      `SELECT * FROM medical_records 
       WHERE patientId = ? 
       ORDER BY date DESC`,
      [id]
    );

    // Get prescription history
    const [prescriptions] = await db.query(
      `SELECT p.*, u.name as doctorName 
       FROM prescriptions p
       LEFT JOIN users u ON p.doctorId = u.id
       WHERE p.patientId = ? 
       ORDER BY p.createdAt DESC`,
      [id]
    );

    res.json({
      records: records.map(row => ({
        id: row.id,
        diagnosis: row.diagnosis,
        notes: row.notes,
        type: row.type,
        provider: row.provider,
        date: row.date
      })),
      prescriptions: prescriptions.map(row => ({
        id: row.id,
        medicationName: row.medicationName,
        dosage: row.dosage,
        frequency: row.frequency,
        duration: row.duration,
        quantity: row.quantity,
        totalPrice: parseFloat(row.totalPrice),
        status: row.status,
        date: row.createdAt,
        doctorName: row.doctorName
      }))
    });
  } catch (error) {
    next(error);
  }
};
