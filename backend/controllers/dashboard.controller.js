import { db } from '../config/database.js';

// Admin Dashboard - Daily Finance Reports
export const getDailyFinanceReports = async (req, res, next) => {
  try {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().split('T')[0];

    // Get income from prescriptions
    const [incomeRows] = await db.query(
      `SELECT COALESCE(SUM(totalPrice), 0) as income 
       FROM prescriptions 
       WHERE DATE(createdAt) = ? AND status != 'cancelled'`,
      [targetDate]
    );

    // Get expenses (placeholder - you can expand this)
    const expenses = 0; // TODO: Add expenses table if needed

    // Get daily breakdown for the last 7 days
    const [dailyBreakdown] = await db.query(
      `SELECT 
        DATE(createdAt) as date,
        COALESCE(SUM(totalPrice), 0) as income,
        0 as expenses
       FROM prescriptions 
       WHERE createdAt >= DATE_SUB(?, INTERVAL 7 DAY)
       AND status != 'cancelled'
       GROUP BY DATE(createdAt)
       ORDER BY date DESC`,
      [targetDate]
    );

    res.json({
      income: parseFloat(incomeRows[0].income || 0),
      expenses,
      netProfit: parseFloat(incomeRows[0].income || 0) - expenses,
      dailyBreakdown: dailyBreakdown.map(row => ({
        date: row.date.toISOString().split('T')[0],
        income: parseFloat(row.income),
        expenses: parseFloat(row.expenses)
      }))
    });
  } catch (error) {
    next(error);
  }
};

// Admin Dashboard - Product Profitability
export const getProductProfitability = async (req, res, next) => {
  try {
    const { period = 'monthly' } = req.query;

    let dateFilter = 'DATE(createdAt) >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)';
    if (period === 'weekly') {
      dateFilter = 'DATE(createdAt) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)';
    } else if (period === 'daily') {
      dateFilter = 'DATE(createdAt) = CURDATE()';
    }

    const [products] = await db.query(
      `SELECT 
        medicationName as name,
        COUNT(*) as salesCount,
        SUM(quantity) as totalQuantity,
        SUM(totalPrice) as revenue,
        SUM(totalPrice) * 0.3 as profit
       FROM prescriptions
       WHERE ${dateFilter} AND status != 'cancelled'
       GROUP BY medicationName
       ORDER BY revenue DESC`
    );

    res.json({
      products: products.map(row => ({
        name: row.name,
        salesCount: row.salesCount,
        totalQuantity: row.totalQuantity,
        revenue: parseFloat(row.revenue || 0),
        profit: parseFloat(row.profit || 0)
      }))
    });
  } catch (error) {
    next(error);
  }
};

// Admin Dashboard - Agent Attendance
export const getAgentAttendance = async (req, res, next) => {
  try {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().split('T')[0];

    const [attendance] = await db.query(
      `SELECT 
        a.id,
        a.type,
        a.timestamp,
        u.id as agentId,
        u.name as agentName,
        u.role,
        u.email
       FROM attendance a
       JOIN users u ON a.userId = u.id
       WHERE DATE(a.timestamp) = ?
       ORDER BY a.timestamp DESC`,
      [targetDate]
    );

    // Get active count (check-ins without corresponding check-outs)
    const [activeCount] = await db.query(
      `SELECT COUNT(DISTINCT userId) as count
       FROM attendance a1
       WHERE DATE(a1.timestamp) = ? 
       AND a1.type = 'check-in'
       AND NOT EXISTS (
         SELECT 1 FROM attendance a2
         WHERE a2.userId = a1.userId
         AND DATE(a2.timestamp) = DATE(a1.timestamp)
         AND a2.type = 'check-out'
         AND a2.timestamp > a1.timestamp
       )`,
      [targetDate]
    );

    res.json({
      logs: attendance.map(row => ({
        id: row.id,
        agentId: row.agentId,
        agentName: row.agentName,
        role: row.role,
        type: row.type,
        timestamp: row.timestamp,
        checkedIn: row.type === 'check-in'
      })),
      activeCount: activeCount[0].count || 0
    });
  } catch (error) {
    next(error);
  }
};

// Admin Dashboard - Audit Log
export const getAuditLog = async (req, res, next) => {
  try {
    const { action, user, limit = 50, offset = 0 } = req.query;

    let query = `
      SELECT 
        al.id,
        al.action,
        al.details,
        al.entityType,
        al.entityId,
        al.timestamp,
        u.id as userId,
        u.name as userName,
        u.email
      FROM audit_logs al
      LEFT JOIN users u ON al.userId = u.id
      WHERE 1=1
    `;
    const params = [];

    if (action) {
      query += ' AND al.action LIKE ?';
      params.push(`%${action}%`);
    }

    if (user) {
      query += ' AND (u.name LIKE ? OR u.email LIKE ?)';
      params.push(`%${user}%`, `%${user}%`);
    }

    query += ' ORDER BY al.timestamp DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [logs] = await db.query(query, params);

    // Get total count
    const [countResult] = await db.query(
      query.replace('SELECT al.id, al.action', 'SELECT COUNT(*) as total').replace('ORDER BY al.timestamp DESC LIMIT ? OFFSET ?', ''),
      params.slice(0, -2)
    );

    res.json({
      logs: logs.map(row => ({
        id: row.id,
        action: row.action,
        details: row.details,
        entityType: row.entityType,
        entityId: row.entityId,
        timestamp: row.timestamp,
        userId: row.userId,
        userName: row.userName
      })),
      total: countResult[0]?.total || 0
    });
  } catch (error) {
    next(error);
  }
};

// Doctor Dashboard - Patient Queue
export const getPatientQueue = async (req, res, next) => {
  try {
    // Get patients with pending prescriptions or appointments
    const [patients] = await db.query(
      `SELECT DISTINCT
        u.id,
        u.name,
        u.email,
        COUNT(p.id) as pendingPrescriptions,
        MAX(p.createdAt) as lastVisit
       FROM users u
       LEFT JOIN prescriptions p ON u.id = p.patientId AND p.status = 'pending'
       WHERE u.role = 'patient'
       GROUP BY u.id, u.name, u.email
       HAVING pendingPrescriptions > 0 OR lastVisit IS NULL
       ORDER BY lastVisit ASC, pendingPrescriptions DESC
       LIMIT 20`
    );

    const queueCount = patients.length;
    const today = new Date().toISOString().split('T')[0];

    // Get today's consultations count
    const [todayCount] = await db.query(
      `SELECT COUNT(*) as count
       FROM prescriptions
       WHERE doctorId = ? AND DATE(createdAt) = ?`,
      [req.userId, today]
    );

    res.json({
      patients: patients.map((patient, index) => ({
        id: patient.id,
        name: patient.name,
        email: patient.email,
        appointmentTime: patient.lastVisit,
        waitTime: index * 5, // Estimated wait time
        priority: patient.pendingPrescriptions > 2 ? 'urgent' : 'normal'
      })),
      queueCount,
      todayCount: todayCount[0].count || 0,
      avgWaitTime: Math.round(queueCount * 5 / 2)
    });
  } catch (error) {
    next(error);
  }
};

// Doctor Dashboard - Patient Sales History
export const getPatientSalesHistory = async (req, res, next) => {
  try {
    const { patientId } = req.params;

    const [sales] = await db.query(
      `SELECT 
        p.id,
        p.medicationName,
        p.dosage,
        p.frequency,
        p.duration,
        p.quantity,
        p.totalPrice,
        p.instructions,
        p.status,
        p.createdAt,
        doc.name as doctorName
       FROM prescriptions p
       LEFT JOIN users doc ON p.doctorId = doc.id
       WHERE p.patientId = ?
       ORDER BY p.createdAt DESC`,
      [patientId]
    );

    res.json(sales.map(row => ({
      id: row.id,
      medicationName: row.medicationName,
      dosage: row.dosage,
      frequency: row.frequency,
      duration: row.duration,
      quantity: row.quantity,
      totalPrice: parseFloat(row.totalPrice),
      instructions: row.instructions,
      status: row.status,
      createdAt: row.createdAt,
      doctorName: row.doctorName
    })));
  } catch (error) {
    next(error);
  }
};

// Pharmacist Dashboard - Inventory
export const getInventory = async (req, res, next) => {
  try {
    const { search, available, category } = req.query;

    let query = 'SELECT * FROM inventory WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (name LIKE ? OR sku LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (available !== undefined) {
      if (available === 'true') {
        query += ' AND quantity > 0';
      } else {
        query += ' AND quantity = 0';
      }
    }

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ' ORDER BY name ASC';

    const [items] = await db.query(query, params);

    res.json({
      items: items.map(row => ({
        id: row.id,
        name: row.name,
        sku: row.sku,
        category: row.category,
        dosage: row.dosage,
        variant: row.variant,
        quantity: row.quantity,
        minimumStock: row.minimumStock,
        maximumStock: row.maximumStock,
        price: parseFloat(row.price),
        location: row.location
      })),
      totalProducts: items.length,
      availableItems: items.filter(item => item.quantity > 0).length
    });
  } catch (error) {
    next(error);
  }
};

// Pharmacist Dashboard - Low Stock Alerts
export const getLowStockAlerts = async (req, res, next) => {
  try {
    const [items] = await db.query(
      `SELECT * FROM inventory 
       WHERE quantity <= minimumStock 
       ORDER BY quantity ASC`
    );

    res.json({
      items: items.map(row => ({
        id: row.id,
        name: row.name,
        sku: row.sku,
        quantity: row.quantity,
        minimumStock: row.minimumStock,
        category: row.category
      })),
      count: items.length
    });
  } catch (error) {
    next(error);
  }
};

// Patient Dashboard - Records
export const getPatientRecords = async (req, res, next) => {
  try {
    const patientId = req.userId;

    // Get prescriptions
    const [prescriptions] = await db.query(
      `SELECT * FROM prescriptions 
       WHERE patientId = ? 
       ORDER BY createdAt DESC`,
      [patientId]
    );

    // Get total records count
    const [countResult] = await db.query(
      `SELECT COUNT(*) as total FROM prescriptions WHERE patientId = ?`,
      [patientId]
    );

    res.json({
      prescriptions: prescriptions.map(row => ({
        id: row.id,
        medicationName: row.medicationName,
        dosage: row.dosage,
        frequency: row.frequency,
        duration: row.duration,
        quantity: row.quantity,
        totalPrice: parseFloat(row.totalPrice),
        status: row.status,
        date: row.createdAt
      })),
      totalRecords: countResult[0].total || 0,
      patientId
    });
  } catch (error) {
    next(error);
  }
};

// Patient Dashboard - Active Prescriptions
export const getActivePrescriptions = async (req, res, next) => {
  try {
    const patientId = req.userId;

    const [prescriptions] = await db.query(
      `SELECT * FROM prescriptions 
       WHERE patientId = ? AND status IN ('active', 'pending')
       ORDER BY createdAt DESC`,
      [patientId]
    );

    res.json(prescriptions.map(row => ({
      id: row.id,
      medicationName: row.medicationName,
      dosage: row.dosage,
      frequency: row.frequency,
      duration: row.duration,
      quantity: row.quantity,
      instructions: row.instructions,
      totalPrice: parseFloat(row.totalPrice),
      status: row.status,
      startDate: row.createdAt,
      expiryDate: row.duration ? new Date(new Date(row.createdAt).getTime() + row.duration * 24 * 60 * 60 * 1000) : null,
      needsRenewal: row.status === 'active' && new Date(row.createdAt).getTime() + (row.duration * 24 * 60 * 60 * 1000) < Date.now()
    })));
  } catch (error) {
    next(error);
  }
};
