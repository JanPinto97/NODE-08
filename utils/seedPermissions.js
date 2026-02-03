const Permission = require('../models/Permission');

const permissions = [
  // TASKS
  { name: 'tasks:create', description: 'Create new tasks', category: 'tasks', isSystem: true },
  { name: 'tasks:read', description: 'View tasks', category: 'tasks', isSystem: true },
  { name: 'tasks:update', description: 'Update existing tasks', category: 'tasks', isSystem: true },
  { name: 'tasks:delete', description: 'Delete tasks', category: 'tasks', isSystem: true },

  // USERS
  { name: 'users:manage', description: 'Create, update and delete users', category: 'users', isSystem: true },
  { name: 'users:read', description: 'View users list and details', category: 'users', isSystem: true },

  // ROLES
  { name: 'roles:manage', description: 'Create, update and delete roles', category: 'roles', isSystem: true },
  { name: 'roles:read', description: 'View roles', category: 'roles', isSystem: true },

  // PERMISSIONS
  { name: 'permissions:manage', description: 'Manage system permissions', category: 'permissions', isSystem: true },
  { name: 'permissions:read', description: 'View permissions', category: 'permissions', isSystem: true },

  // AUDIT
  { name: 'audit:read', description: 'View audit logs', category: 'audit', isSystem: true },

  // REPORTS
  { name: 'reports:view', description: 'View system reports', category: 'reports', isSystem: true },
  { name: 'reports:export', description: 'Export reports', category: 'reports', isSystem: true }
];

const seedPermissions = async () => {
  console.log('🌱 Seeding permissions...');
  let createdCount = 0;

  for (const permData of permissions) {
    // Utilitzem findOneAndUpdate amb upsert per garantir que existeix i té les dades correctes
    // Si existeix, actualitzem isSystem per seguretat.
    const perm = await Permission.findOneAndUpdate(
      { name: permData.name },
      permData,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    
    // Per comptar creats hauríem de comprovar si era nou, però findOneAndUpdate
    // no ho diu fàcilment. Almenys sabem que està al dia.
  }

  // Comprovació manual per log
  const count = await Permission.countDocuments();
  console.log(`✅ System Permissions verified (Total: ${count})`);
};

module.exports = seedPermissions;
