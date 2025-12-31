import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize, ROLES } from '../middleware/rbac.middleware.js';
import {
  getAllInventory,
  getInventoryById,
  updateInventory,
  dispense,
  getLowStock
} from '../controllers/inventory.controller.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Most routes require pharmacist or admin role
router.get('/', authorize('pharmacist', 'Pharmacist', 'admin', 'Administrator'), getAllInventory);
router.get('/low-stock', authorize('pharmacist', 'Pharmacist', 'admin', 'Administrator'), getLowStock);
router.get('/:id', authorize('pharmacist', 'Pharmacist', 'admin', 'Administrator'), getInventoryById);
router.put('/:id', authorize('pharmacist', 'Pharmacist', 'admin', 'Administrator'), updateInventory);
router.post('/dispense', authorize('pharmacist', 'Pharmacist'), dispense);

export default router;
