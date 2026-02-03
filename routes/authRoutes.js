const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Eliminem la dependència directa d'authController.checkPermission per a l'ús de checkPermission middleware si fos diferent, 
// però la Fase 10 deia que ho fèiem al controller 'authController'.
// L'anterior implementació de rutes només tenia check-permission.
// Ara afegim register i login per completar la lògica d'autenticació mínima.

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/check-permission', authController.checkPermission);

module.exports = router;
