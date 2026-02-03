const checkPermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      // 1. Verificar si hi ha usuari (depèn del middleware d'autenticació previ)
      if (!req.user) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'User authentication missing'
        });
      }

      // 2. Delegar completament la decisió al model d'usuari
      // El model sap si l'usuari té el permís (via rols -> permisos)
      const hasPermission = await req.user.hasPermission(requiredPermission);

      if (!hasPermission) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'You do not have the required permission',
          requiredPermission: requiredPermission
        });
      }

      // 3. Permís concedit, passem al següent middleware/controlador
      next();

    } catch (error) {
      console.error('Error in checkPermission middleware:', error);
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'Could not verify permissions'
      });
    }
  };
};

module.exports = checkPermission;
