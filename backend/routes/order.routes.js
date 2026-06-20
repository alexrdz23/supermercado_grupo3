import express from 'express';
import { createOrder, getAllOrders, getOrderById, updateOrderStatus } from '../controllers/order.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';
import { permitirRoles } from '../middlewares/role.middleware.js';

const router = express.Router();

router.get('/', verificarToken, getAllOrders);
router.get('/:id', verificarToken, getOrderById);

router.post('/', verificarToken, createOrder);
router.put('/:id/estado', verificarToken, permitirRoles('admin'), updateOrderStatus);

export default router;