import express from 'express';
import { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct } from '../controllers/product.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';
import { permitirRoles } from '../middlewares/role.middleware.js';

const router = express.Router();

router.get('/', verificarToken, getAllProducts);
router.get('/:id', verificarToken, getProductById);

router.post('/', verificarToken, permitirRoles('admin'), createProduct);
router.put('/:id', verificarToken, permitirRoles('admin'), updateProduct);
router.delete('/:id', verificarToken, permitirRoles('admin'), deleteProduct);

export default router;