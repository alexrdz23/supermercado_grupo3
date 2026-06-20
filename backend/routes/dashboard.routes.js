import express from 'express';
import { getDashboardData } from '../controllers/dashboard.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/totales', verificarToken, async (req, res) => {
  try {
    const [productos] = await pool.query('SELECT COUNT(*) as total FROM productos');
    const [proveedores] = await pool.query('SELECT COUNT(*) as total FROM proveedores');
    const [ordenes] = await pool.query('SELECT COUNT(*) as total FROM ordenes');

    res.json({
      productos: productos[0].total,
      proveedores: proveedores[0].total,
      ordenes: ordenes[0].total
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener totales', error: error.message });
  }
});

export default router;