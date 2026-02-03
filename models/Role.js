const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  description: {
    type: String
  },
  permissions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Permission'
  }],
  isSystem: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true // Automàticament gestiona createdAt i updatedAt
});

// Mètode per afegir un permís sense duplicats
roleSchema.methods.addPermission = function(permissionId) {
  if (!this.permissions.includes(permissionId)) {
    this.permissions.addToSet(permissionId);
  }
  return this.save();
};

// Mètode per eliminar un permís
roleSchema.methods.removePermission = function(permissionId) {
  this.permissions.pull(permissionId);
  return this.save();
};

// Mètode per comprovar si té un permís
roleSchema.methods.hasPermission = function(permissionId) {
  return this.permissions.some(id => id.toString() === permissionId.toString());
};

module.exports = mongoose.model('Role', roleSchema);
