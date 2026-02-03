const User = require('../models/User');
const Role = require('../models/Role');

// 1. Assignar rol a usuari
exports.assignRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { roleId } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const role = await Role.findById(roleId);
    if (!role) {
      return res.status(404).json({ error: 'Role not found' });
    }

    await user.addRole(role._id);

    // Retorna rols actuals i permisos
    const permissions = await user.getPermissions();
    // Poblem rols per mostrar informació completa
    await user.populate('roles');

    res.json({
      roles: user.roles,
      effectivePermissions: permissions
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2. Eliminar rol d'usuari
exports.removeRole = async (req, res) => {
  try {
    const { userId, roleId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Comprovar si l'usuari té el rol
    // Nota: user.roles conté ObjectIds
    const hasRole = user.roles.some(r => r.toString() === roleId);
    if (!hasRole) {
      return res.status(400).json({ error: 'User does not have this role' });
    }

    // Validar que no es quedi sense rols
    if (user.roles.length <= 1) {
      return res.status(400).json({ error: 'Cannot remove the last role from a user' });
    }

    await user.removeRole(roleId);

    // Retornem estat actualitzat
    const permissions = await user.getPermissions();
    await user.populate('roles');

    res.json({
      message: 'Role removed successfully',
      roles: user.roles,
      effectivePermissions: permissions
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 3. Obtenir permisos efectius d'un usuari
exports.getUserEffectivePermissions = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const permissions = await user.getPermissions();
    // Ordenar alfabèticament
    permissions.sort();

    res.json({
      userId: user._id,
      username: user.username,
      permissions
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
