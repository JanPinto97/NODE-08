require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Import utilities
const seedPermissions = require('./utils/seedPermissions');
const seedRoles = require('./utils/seedRoles');

// Import Middleware
const auditMiddleware = require('./middleware/auditMiddleware');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const permissionRoutes = require('./routes/permissionRoutes');
const roleRoutes = require('./routes/roleRoutes');
const taskRoutes = require('./routes/taskRoutes');
const auditRoutes = require('./routes/auditRoutes');

const app = express();

// 1. Configuració base
app.use(cors());
app.use(express.json());

// 2. Connexió a MongoDB i Seeds
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ex8';

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    
    // 3. Executar seeds automàticament
    try {
      await seedPermissions();
      await seedRoles();
      console.log('✅ Seeds executed successfully');
    } catch (err) {
      console.error('❌ Error executing seeds:', err);
    }
  })
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err);
  });

// 4. Middleware d'autenticació
const authMiddleware = require('./middleware/authMiddleware');
app.use(authMiddleware);

// 5. Middleware d'auditoria global
// Registra accions rellevants, depenent d'autenticació prèvia
app.use(auditMiddleware);

// 6. Registre de Rutes
app.use('/api/auth', authRoutes); // Rutes públiques (login, check-permissions amb auth)
app.use('/api/admin', adminRoutes); // Gestió d'usuaris (/users)
app.use('/api/admin/permissions', permissionRoutes); // Gestió de permisos
app.use('/api/admin/roles', roleRoutes); // Gestió de rols
app.use('/api/admin/audit', auditRoutes); // Gestió d'auditoria
app.use('/api/tasks', taskRoutes); // Gestió de tasques

// 7. Middleware d'errors (opcional, per defecte d'Express)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

// Arrencada del servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

module.exports = app;
