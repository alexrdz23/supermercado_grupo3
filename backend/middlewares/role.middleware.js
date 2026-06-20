export const permitirRoles = (...rolesPermitidos) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(500).json({ mensaje: 'Error de servidor: Se intentó verificar el rol sin autenticar el token primero.' });
        }

        if (!rolesPermitidos.includes(req.user.rol)) {
            return res.status(403).json({ 
                mensaje: `Acceso prohibido. Tu rol de '${req.user.rol}' no tiene permisos para realizar esta acción.` 
            });
        }

        next();
    };
};