import pool from '../db.js';

export const getAllSuppliers = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM proveedores ORDER BY nombre ASC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener proveedores', error: error.message });
    }
};

export const getSupplierById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM proveedores WHERE id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ mensaje: 'Proveedor no encontrado' });
        }

        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener el proveedor', error: error.message });
    }
};

export const createSupplier = async (req, res) => {
    try {
        const { nombre, contacto, telefono, email, direccion } = req.body;

        if (!nombre) {
            return res.status(400).json({ mensaje: 'El nombre del proveedor es obligatorio' });
        }

        const [result] = await pool.query(
            `INSERT INTO proveedores (nombre, contacto, telefono, email, direccion) 
             VALUES (?, ?, ?, ?, ?)`,
            [nombre, contacto || null, telefono || null, email || null, direccion || null]
        );

        res.status(201).json({ 
            mensaje: 'Proveedor registrado exitosamente', 
            id: result.insertId 
        });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al registrar proveedor', error: error.message });
    }
};

export const updateSupplier = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, contacto, telefono, email, direccion } = req.body;

        const [check] = await pool.query('SELECT id FROM proveedores WHERE id = ?', [id]);
        if (check.length === 0) {
            return res.status(404).json({ mensaje: 'Proveedor no encontrado' });
        }

        await pool.query(
            `UPDATE proveedores 
             SET nombre = ?, contacto = ?, telefono = ?, email = ?, direccion = ? 
             WHERE id = ?`,
            [nombre, contacto, telefono, email, direccion, id]
        );

        res.json({ mensaje: 'Proveedor actualizado correctamente' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al actualizar proveedor', error: error.message });
    }
};

export const deleteSupplier = async (req, res) => {
    try {
        const { id } = req.params;

        const [check] = await pool.query('SELECT id FROM proveedores WHERE id = ?', [id]);
        if (check.length === 0) {
            return res.status(404).json({ mensaje: 'Proveedor no encontrado' });
        }

        await pool.query('DELETE FROM proveedores WHERE id = ?', [id]);
        res.json({ mensaje: 'Proveedor eliminado correctamente del sistema' });
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).json({ 
                mensaje: 'No se puede eliminar el proveedor porque tiene órdenes de compra históricas asignadas.' 
            });
        }
        res.status(500).json({ mensaje: 'Error al eliminar proveedor', error: error.message });
    }
};