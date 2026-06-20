import pool from '../db.js';

export const getAllProducts = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM productos ORDER BY fecha_creacion DESC');
        
        const productosConAlerta = rows.map(producto => ({
            ...producto,
            alerta_stock: producto.stock_actual < producto.stock_minimo
        }));

        res.json(productosConAlerta);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener productos', error: error.message });
    }
};

export const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM productos WHERE id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        const producto = rows[0];
        res.json({
            ...producto,
            alerta_stock: producto.stock_actual < producto.stock_minimo
        });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener el producto', error: error.message });
    }
};

export const createProduct = async (req, res) => {
    try {
        const { codigo, nombre, descripcion, precio, stock_minimo, stock_actual, categoria, imagen_url } = req.body;

        const [existing] = await pool.query('SELECT id FROM productos WHERE codigo = ?', [codigo]);
        if (existing.length > 0) {
            return res.status(400).json({ mensaje: 'El código de producto ya está registrado' });
        }

        const [result] = await pool.query(
            `INSERT INTO productos (codigo, nombre, descripcion, precio, stock_minimo, stock_actual, categoria, imagen_url) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [codigo, nombre, descripcion, precio, stock_minimo || 5, stock_actual || 0, categoria, imagen_url || null]
        );

        res.status(201).json({ 
            mensaje: 'Producto creado exitosamente', 
            id: result.insertId 
        });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al crear producto', error: error.message });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { codigo, nombre, descripcion, precio, stock_minimo, stock_actual, categoria, imagen_url } = req.body;

        const [productCheck] = await pool.query('SELECT id FROM productos WHERE id = ?', [id]);
        if (productCheck.length === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        const [codeCheck] = await pool.query('SELECT id FROM productos WHERE codigo = ? AND id != ?', [codigo, id]);
        if (codeCheck.length > 0) {
            return res.status(400).json({ mensaje: 'El código de producto ya está siendo usado por otro artículo' });
        }

        await pool.query(
            `UPDATE productos 
             SET codigo = ?, nombre = ?, descripcion = ?, precio = ?, stock_minimo = ?, stock_actual = ?, categoria = ?, imagen_url = ? 
             WHERE id = ?`,
            [codigo, nombre, descripcion, precio, stock_minimo, stock_actual, categoria, imagen_url, id]
        );

        res.json({ mensaje: 'Producto actualizado exitosamente' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al actualizar producto', error: error.message });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const [productCheck] = await pool.query('SELECT id FROM productos WHERE id = ?', [id]);
        if (productCheck.length === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        await pool.query('DELETE FROM productos WHERE id = ?', [id]);
        res.json({ mensaje: 'Producto eliminado permanentemente de los registros' });
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).json({ 
                mensaje: 'No se puede eliminar el producto porque está asociado a una orden de compra existente.' 
            });
        }
        res.status(500).json({ mensaje: 'Error al eliminar producto', error: error.message });
    }
};