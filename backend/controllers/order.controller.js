import pool from '../db.js';

export const createOrder = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        const { proveedor_id, productos } = req.body; 
        const usuario_id = req.user.id;

        if (!productos || productos.length === 0) {
            return res.status(400).json({ mensaje: 'Debe agregar al menos un producto a la orden.' });
        }

        await connection.beginTransaction();

        let totalOrden = 0;
        productos.forEach(p => {
            totalOrden += p.cantidad * p.precio_unitario;
        });

        const [ordenResult] = await connection.query(
            'INSERT INTO ordenes_compra (proveedor_id, usuario_id, estado, total) VALUES (?, ?, ?, ?)',
            [proveedor_id, usuario_id, 'Pendiente', totalOrden]
        );
        const ordenId = ordenResult.insertId;

        for (const prod of productos) {
            await connection.query(
                'INSERT INTO detalles_orden (orden_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
                [ordenId, prod.producto_id, prod.cantidad, prod.precio_unitario]
            );
        }

        await connection.commit();
        res.status(201).json({ mensaje: 'Orden de compra creada exitosamente como Pendiente', ordenId });

    } catch (error) {
        await connection.rollback();
        res.status(500).json({ mensaje: 'Error al crear la orden de compra', error: error.message });
    } finally {
        connection.release();
    }
};

export const getAllOrders = async (req, res) => {
    try {
        const { estado } = req.query;
        
        let query = `
            SELECT o.*, p.nombre AS proveedor_nombre, u.nombre AS usuario_nombre 
            FROM ordenes_compra o
            JOIN proveedores p ON o.proveedor_id = p.id
            JOIN usuarios u ON o.usuario_id = u.id
        `;
        const queryParams = [];

        if (estado) {
            query += ' WHERE o.estado = ?';
            queryParams.push(estado);
        }

        query += ' ORDER BY o.fecha_creacion DESC';

        const [rows] = await pool.query(query, queryParams);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al listar las órdenes', error: error.message });
    }
};

export const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;

        const [orden] = await pool.query(`
            SELECT o.*, p.nombre AS proveedor_nombre, u.nombre AS usuario_nombre 
            FROM ordenes_compra o
            JOIN proveedores p ON o.proveedor_id = p.id
            JOIN usuarios u ON o.usuario_id = u.id
            WHERE o.id = ?`, [id]);

        if (orden.length === 0) {
            return res.status(404).json({ mensaje: 'Orden de compra no encontrada' });
        }

        const [detalles] = await pool.query(`
            SELECT d.*, prod.nombre AS producto_nombre, prod.codigo AS producto_codigo
            FROM detalles_orden d
            JOIN productos prod ON d.producto_id = prod.id
            WHERE d.orden_id = ?`, [id]);

        res.json({
            orden: orden[0],
            detalles
        });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener el detalle de la orden', error: error.message });
    }
};

export const updateOrderStatus = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        const { id } = req.params;
        const { nuevoEstado } = req.body;

        const [ordenCheck] = await connection.query('SELECT estado FROM ordenes_compra WHERE id = ?', [id]);
        if (ordenCheck.length === 0) {
            return res.status(404).json({ mensaje: 'Orden de compra no encontrada' });
        }

        const estadoActual = ordenCheck[0].estado;

        if (estadoActual === 'Completada' || estadoActual === 'Cancelada') {
            return res.status(400).json({ mensaje: `No se puede modificar el estado. La orden ya se encuentra ${estadoActual}.` });
        }

        await connection.beginTransaction();

        await connection.query('UPDATE ordenes_compra SET estado = ? WHERE id = ?', [nuevoEstado, id]);

        if (nuevoEstado === 'Completada') {
            const [detalles] = await connection.query('SELECT producto_id, cantidad FROM detalles_orden WHERE orden_id = ?', [id]);
            
            for (const item of detalles) {
                await connection.query(
                    'UPDATE productos SET stock_actual = stock_actual + ? WHERE id = ?',
                    [item.cantidad, item.producto_id]
                );
            }
        }

        await connection.commit();
        res.json({ mensaje: `La orden #${id} fue actualizada a '${nuevoEstado}' exitosamente.` });

    } catch (error) {
        await connection.rollback();
        res.status(500).json({ mensaje: 'Error al procesar el cambio de estado', error: error.message });
    } finally {
        connection.release();
    }
};