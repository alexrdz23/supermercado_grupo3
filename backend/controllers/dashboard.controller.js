import pool from '../db.js';

export const getDashboardData = async (req, res) => {
    try {
        const [totalProductosRows] = await pool.query('SELECT COUNT(*) AS total FROM productos');
        const [totalProveedoresRows] = await pool.query('SELECT COUNT(*) AS total FROM proveedores');
        const [totalOrdenesRows] = await pool.query('SELECT COUNT(*) AS total FROM ordenes_compra');

        const [stockBajoRows] = await pool.query(`
            SELECT id, codigo, nombre, stock_minimo, stock_actual, categoria 
            FROM productos 
            WHERE stock_actual < stock_minimo
            ORDER BY stock_actual ASC
        `);

        const [ordenesPorMesRows] = await pool.query(`
            SELECT 
                DATE_FORMAT(fecha_creacion, '%Y-%m') AS mes,
                COUNT(*) AS cantidad_ordenes,
                SUM(total) AS monto_total
            FROM ordenes_compra
            WHERE fecha_creacion >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
            GROUP BY DATE_FORMAT(fecha_creacion, '%Y-%m')
            ORDER BY mes ASC
        `);

        res.json({
            totales: {
                productos: totalProductosRows[0].total,
                proveedores: totalProveedoresRows[0].total,
                ordenes: totalOrdenesRows[0].total
            },
            productosStockBajo: stockBajoRows,
            ordenesPorMes: ordenesPorMesRows
        });

    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al compilar las métricas del dashboard', 
            error: error.message 
        });
    }
};