import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  getAllTickets,
  getTicketById,
  createTicket,
  assignTicket,
  resolveTicket,
  updateTicket
} from '../controllers/support.controller.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/tickets', getAllTickets);
router.get('/tickets/:id', getTicketById);
router.post('/tickets', createTicket);
router.post('/tickets/:id/assign', assignTicket);
router.post('/tickets/:id/resolve', resolveTicket);
router.put('/tickets/:id', updateTicket);

export default router;
