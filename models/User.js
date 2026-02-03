const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  roles: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role'
  }]
}, {
  timestamps: true
});

// 1. Afegir un rol
userSchema.methods.addRole = function(roleId) {
  if (!this.roles.includes(roleId)) {
    this.roles.addToSet(roleId);
  }
  return this.save();
};

// 2. Eliminar un rol
userSchema.methods.removeRole = function(roleId) {
  this.roles.pull(roleId);
  return this.save();
};

// 3. Obtenir tots els permisos efectius
userSchema.methods.getPermissions = async function() {
  // Poblar rols i els seus permisos
  await this.populate({
    path: 'roles',
    populate: {
      path: 'permissions',
      model: 'Permission'
    }
  });

  const permissions = new Set();

  if (this.roles && this.roles.length > 0) {
    this.roles.forEach(role => {
      if (role.permissions && role.permissions.length > 0) {
        role.permissions.forEach(permission => {
          if (permission.name) {
            permissions.add(permission.name);
          }
        });
      }
    });
  }

  return Array.from(permissions);
};

// 4. Verificar si té un permís concret
userSchema.methods.hasPermission = async function(requiredPermission) {
  const permissions = await this.getPermissions();
  return permissions.includes(requiredPermission);
};

module.exports = mongoose.model('User', userSchema);
