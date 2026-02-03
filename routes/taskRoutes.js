const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const checkPermission = require('../middleware/checkPermission');

// Assumim que ja existeix un middleware d'autenticació previ (auth) 
// que injecta req.user. Aquí apliquem només els permisos.

// GET /api/tasks (tasks:read)
router.get('/', 
  checkPermission('tasks:read'), 
  taskController.getTasks
);

// POST /api/tasks (tasks:create)
router.post('/', 
  checkPermission('tasks:create'), 
  taskController.createTask
);

// GET /api/tasks/:id (tasks:read)
router.get('/:id', 
  checkPermission('tasks:read'), 
  taskController.getTaskById
);

// PUT /api/tasks/:id (tasks:update)
router.put('/:id', 
  checkPermission('tasks:update'), 
  taskController.updateTask
);

// DELETE /api/tasks/:id (tasks:delete)
router.delete('/:id', 
  checkPermission('tasks:delete'), 
  taskController.deleteTask
);

module.exports = router;
