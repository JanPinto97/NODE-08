const express = require('express');
const router = express.Router();
const permissionController = require('../controllers/permissionController');
const checkPermission = require('../middleware/checkPermission');

// Assumim que hi haurà un middleware d'autenticació previ a app.js que posa req.user
// Aquí apliquem la protecció de permisos específica

// Crear permís (permissions:manage)
router.post('/', 
  checkPermission('permissions:manage'), 
  permissionController.createPermission
);

// Llistar permisos (permissions:read)
// Suporta ?groupBy=category
router.get('/', 
  checkPermission('permissions:read'), 
  permissionController.getPermissions
);

// Llistar categories (permissions:read)
router.get('/categories', 
  checkPermission('permissions:read'), 
  permissionController.getCategories
);

// Editar permís (permissions:manage)
router.put('/:id', 
  checkPermission('permissions:manage'), 
  permissionController.updatePermission
);

// Eliminar permís (permissions:manage)
router.delete('/:id', 
  checkPermission('permissions:manage'), 
  permissionController.deletePermission
);

module.exports = router;
