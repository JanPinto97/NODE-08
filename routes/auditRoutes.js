const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');
const checkPermission = require('../middleware/checkPermission');

// Protegim totes les rutes d'auditoria amb el permís 'audit:read'
router.get('/', 
  checkPermission('audit:read'), 
  auditController.getAuditLogs
);

router.get('/stats', 
  checkPermission('audit:read'), 
  auditController.getAuditStats
);

router.get('/:id', 
  checkPermission('audit:read'), 
  auditController.getAuditLogById
);

router.get('/user/:userId', 
  checkPermission('audit:read'), 
  auditController.getUserHistory
);

module.exports = router;
