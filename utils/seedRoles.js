const Role = require('../models/Role');
const Permission = require('../models/Permission');

const roleDefs = [
  {
    name: 'admin',
    description: 'System Administrator - Full Access',
    isSystem: true,
    permissions: '*' // Special flag for us to handle
  },
  {
    name: 'user',
    description: 'Standard User - Manage own tasks',
    isSystem: true,
    permissions: ['tasks:create', 'tasks:read', 'tasks:update', 'tasks:delete']
  },
  {
    name: 'viewer',
    description: 'Read Only Access',
    isSystem: false,
    permissions: ['tasks:read']
  },
  {
    name: 'editor',
    description: 'Editor Access - manage tasks',
    isSystem: false,
    permissions: ['tasks:create', 'tasks:read', 'tasks:update', 'tasks:delete']
  }
];

const seedRoles = async () => {
  console.log('🌱 Seeding roles...');

  // 1. Obtenir tots els permisos per referència
  const allPermissions = await Permission.find();
  const permMap = {};
  allPermissions.forEach(p => {
    permMap[p.name] = p._id;
  });

  for (const roleDef of roleDefs) {
    let rolePermIds = [];

    if (roleDef.permissions === '*') {
      // Assignar TOTS els permisos
      rolePermIds = allPermissions.map(p => p._id);
    } else {
      // Assignar selectivament
      rolePermIds = roleDef.permissions.map(name => permMap[name]).filter(id => id);
    }

    // Upsert Role
    await Role.findOneAndUpdate(
      { name: roleDef.name },
      {
        name: roleDef.name,
        description: roleDef.description,
        isSystem: roleDef.isSystem,
        permissions: rolePermIds
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  const count = await Role.countDocuments();
  console.log(`✅ Roles verified (Total: ${count})`);
};

module.exports = seedRoles;
