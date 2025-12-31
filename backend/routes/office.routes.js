import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { checkIn, checkOut, getAttendanceStatus, logAction } from '../controllers/office.controller.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.post('/attendance/check-in', checkIn);
router.post('/attendance/check-out', checkOut);
router.get('/attendance/status', getAttendanceStatus);
router.post('/audit/log', logAction);

export default router;
