# Sistema de Control de Inventarios - Supermercado

Este proyecto es una plataforma Full-Stack desacoplada diseñada para la automatización, gestión y abastecimiento seguro de inventarios.

## Stack Tecnológico
* **Frontend:** Angular 18 (Componentes Standalone & Signals)
* **Backend:** Node.js & Express API
* **Base de Datos:** MySQL

## Instrucciones de Instalación y Despliegue

### 1. Clonar el repositorio
```bash
git clone [https://github.com/TU_USUARIO/supermercado-el-ahorro.git](https://github.com/TU_USUARIO/supermercado-el-ahorro.git)
cd supermercado-el-ahorro

2. Configuración de la Base de Datos
Abra MySQL Workbench o su gestor de preferencia.

Ejecute de forma íntegra el script SQL de inicialización ubicado en backend/database.sql.

3. Configuración del Backend (Node.js)
Diríjase a la carpeta del servidor desde la raíz del proyecto:

Bash
cd backend
Instale las dependencias de Node.js especificadas en el package.json:

Bash
npm install
Duplique el archivo .env.example y renombre la copia a .env:

Bash
cp .env.example .env
Abra el archivo .env recién creado y configure sus credenciales locales de acceso a MySQL (DB_USER y DB_PASSWORD).

Inicie el servidor de la API en modo de desarrollo:

Bash
npm run dev

4. Configuración del Frontend (Angular)
Abra una nueva terminal (sin cerrar la del backend) y muévase a la carpeta del cliente:

Bash
cd frontend
Instale los paquetes y dependencias de Angular:

Bash
npm install
Levante el servidor de desarrollo local de Angular:

Bash
npm start
Una vez compilado el proyecto con éxito, abra su navegador web e ingrese a la dirección: http://localhost:4200