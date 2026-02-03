const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const checkPermission = require('../middleware/checkPermission');

// Assignar rol a usuari (users:manage)
router.post('/users/:userId/roles', 
  checkPermission('users:manage'), 
  adminController.assignRole
);

// Eliminar rol d'usuari (users:manage)
router.delete('/users/:userId/roles/:roleId', 
  checkPermission('users:manage'), 
  adminController.removeRole
);

// Obtenir permisos efectius (users:read)
router.get('/users/:userId/permissions', 
  checkPermission('users:read'), 
  adminController.getUserEffectivePermissions
);

module.exports = router;
