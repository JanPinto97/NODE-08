const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const checkPermission = require('../middleware/checkPermission');

// Crear rol (roles:manage)
router.post('/', 
  checkPermission('roles:manage'), 
  roleController.createRole
);

// Llistar rols (roles:read)
router.get('/', 
  checkPermission('roles:read'), 
  roleController.getRoles
);

// Obtenir rol (roles:read)
router.get('/:id', 
  checkPermission('roles:read'), 
  roleController.getRoleById
);

// Actualitzar rol (roles:manage)
router.put('/:id', 
  checkPermission('roles:manage'), 
  roleController.updateRole
);

// Eliminar rol (roles:manage)
router.delete('/:id', 
  checkPermission('roles:manage'), 
  roleController.deleteRole
);

// Afegir permís a rol (roles:manage)
router.post('/:id/permissions', 
  checkPermission('roles:manage'), 
  roleController.addPermissionToRole
);

// Treure permís de rol (roles:manage)
router.delete('/:id/permissions/:permissionId', 
  checkPermission('roles:manage'), 
  roleController.removePermissionFromRole
);

module.exports = router;
