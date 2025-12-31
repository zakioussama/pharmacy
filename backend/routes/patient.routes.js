import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';
import {
  getAllPatients,
  getPatientById,
  getMedicalHistory
} from '../controllers/patient.controller.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/', authorize('doctor', 'Doctor', 'admin', 'Administrator'), getAllPatients);
router.get('/:id', getPatientById);
router.get('/:id/history', getMedicalHistory);

export default router;
