import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import supplierRoutes from './routes/supplier.routes.js';
import orderRoutes from './routes/order.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/productos', productRoutes);
app.use('/api/proveedores', supplierRoutes);
app.use('/api/ordenes', orderRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/', (req, res) => {
    res.json({ 
        mensaje: 'API del Supermercado (Grupo 3)',
        modulos: ['Autenticación', 'Productos', 'Proveedores', 'Órdenes de Compra', 'Dashboard']
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(` Servidor levantado en http://localhost:${PORT}`);
});