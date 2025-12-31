import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  getAllSales,
  getSaleById,
  createSale,
  updateSale,
  deleteSale,
  getSalesAttributes
} from '../controllers/sales.controller.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/', getAllSales);
router.get('/attributes', getSalesAttributes);
router.get('/:id', getSaleById);
router.post('/', createSale);
router.put('/:id', updateSale);
router.delete('/:id', deleteSale);

export default router;
