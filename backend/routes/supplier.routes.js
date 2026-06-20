import express from 'express';
import { getAllSuppliers, getSupplierById, createSupplier, updateSupplier, deleteSupplier } from '../controllers/supplier.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';
import { permitirRoles } from '../middlewares/role.middleware.js';

const router = express.Router();

router.get('/', verificarToken, getAllSuppliers);
router.get('/:id', verificarToken, getSupplierById);

router.post('/', verificarToken, permitirRoles('admin'), createSupplier);
router.put('/:id', verificarToken, permitirRoles('admin'), updateSupplier);
router.delete('/:id', verificarToken, permitirRoles('admin'), deleteSupplier);

export default router;