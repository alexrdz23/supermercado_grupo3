CREATE DATABASE IF NOT EXISTS supermercado_ahorro;
USE supermercado_ahorro;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol VARCHAR(20) DEFAULT 'user'
);

CREATE TABLE IF NOT EXISTS proveedores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    ruc VARCHAR(20) NOT NULL UNIQUE,
    direccion TEXT
);

CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS ordenes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    num_orden VARCHAR(50) NOT NULL UNIQUE,
    id_proveedor INT NOT NULL,
    fecha_emision DATE NOT NULL,
    monto_total DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (id_proveedor) REFERENCES proveedores(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS detalles_orden (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_order INT NOT NULL,
    id_producto INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (id_order) REFERENCES ordenes(id) ON DELETE CASCADE,
    FOREIGN KEY (id_producto) REFERENCES productos(id) ON DELETE CASCADE
);

-- Estos son datos listos para insertar
INSERT INTO usuarios (username, password, rol) VALUES 
('admin', '$2b$10$EjemploHashBcryptAdminRolSecure', 'admin'); -- Contraseña es simulada y ya estaencriptada master

INSERT INTO proveedores (nombre, ruc, direccion) VALUES 
('Diunsa', 'HN123456789', 'Tegucigalpa, Honduras'),
('Sula', 'HN987654321', 'San Pedro Sula, Honduras');

INSERT INTO productos (nombre, precio, stock) VALUES 
('Leche Sula 1L', 32.50, 150),
('Arroz Progreso 1KG', 25.00, 300),
('Café Oro 500g', 85.00, 80);