import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize, ROLES } from '../middleware/rbac.middleware.js';
import {
  getDailyFinanceReports,
  getProductProfitability,
  getAgentAttendance,
  getAuditLog,
  getPatientQueue,
  getPatientSalesHistory,
  getInventory,
  getLowStockAlerts,
  getPatientRecords,
  getActivePrescriptions
} from '../controllers/dashboard.controller.js';

const router = express.Router();

// All dashboard routes require authentication
router.use(authenticate);

// Admin routes
router.get('/finance/reports', authorize('admin', 'Administrator'), getDailyFinanceReports);
router.get('/products/profitability', authorize('admin', 'Administrator'), getProductProfitability);
router.get('/attendance', authorize('admin', 'Administrator'), getAgentAttendance);
router.get('/audit', authorize('admin', 'Administrator'), getAuditLog);

// Doctor routes
router.get('/queue', authorize('doctor', 'Doctor'), getPatientQueue);
router.get('/patients/:patientId/sales', authorize('doctor', 'Doctor'), getPatientSalesHistory);

// Pharmacist routes
router.get('/inventory', authorize('pharmacist', 'Pharmacist', 'admin', 'Administrator'), getInventory);
router.get('/inventory/low-stock', authorize('pharmacist', 'Pharmacist', 'admin', 'Administrator'), getLowStockAlerts);

// Patient routes
router.get('/patient/records', authorize('patient', 'Patient'), getPatientRecords);
router.get('/patient/prescriptions', authorize('patient', 'Patient'), getActivePrescriptions);

export default router;
