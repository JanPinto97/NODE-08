const Role = require('../models/Role');
const Permission = require('../models/Permission');

// 1. Crear rol
exports.createRole = async (req, res) => {
  try {
    const { name, description, permissions } = req.body;

    const existing = await Role.findOne({ name });
    if (existing) {
      return res.status(400).json({ error: 'Role name already exists' });
    }

    // Validar que els permisos existeixen (opcional però recomanat)
    if (permissions && permissions.length > 0) {
      const count = await Permission.countDocuments({ _id: { $in: permissions } });
      if (count !== permissions.length) {
        return res.status(400).json({ error: 'One or more permissions do not exist' });
      }
    }

    const role = await Role.create({
      name,
      description,
      permissions: permissions || []
    });

    res.status(201).json(role);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2. Llistar rols
exports.getRoles = async (req, res) => {
  try {
    const roles = await Role.find()
      .populate('permissions')
      .sort({ name: 1 });
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 3. Obtenir rol per ID
exports.getRoleById = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id).populate('permissions');
    if (!role) {
      return res.status(404).json({ error: 'Role not found' });
    }
    res.json(role);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 4. Actualitzar rol (Nom i Descripció)
exports.updateRole = async (req, res) => {
  try {
    const { name, description } = req.body;
    const role = await Role.findById(req.params.id);

    if (!role) {
      return res.status(404).json({ error: 'Role not found' });
    }

    if (role.isSystem) {
      // Si és del sistema, no permetem canviar el nom
      if (name && name !== role.name) {
        return res.status(403).json({ error: 'Cannot rename system roles' });
      }
    }

    role.name = name || role.name;
    role.description = description || role.description;
    
    // Nota: Aquí no actualitzem permisos directament per seguretat/claredat,
    // o podríem fer-ho si volguéssim substituir tota la llista.
    // Per complir amb "Afegir / treure permisos" separadament, millor usar els altres endpoints,
    // però si l'usuari envia "permissions" al body, podríem tractar-ho també.
    // Per simplificar i seguir el requisit d'operacions específiques, mantenim això per info bàsica.
    
    await role.save();
    res.json(role);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 5. Eliminar rol
exports.deleteRole = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) {
      return res.status(404).json({ error: 'Role not found' });
    }

    if (role.isSystem) {
      return res.status(403).json({ error: 'Cannot delete system roles' });
    }

    // TODO: Validar que no hi hagi usuaris amb aquest rol abans d'eliminar
    // Aquesta validació vindrà més endavant segons instruccions.

    await role.deleteOne();
    res.json({ message: 'Role deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 6a. Afegir permís a rol
exports.addPermissionToRole = async (req, res) => {
  try {
    const { permissionId } = req.body;
    const role = await Role.findById(req.params.id);
    
    if (!role) return res.status(404).json({ error: 'Role not found' });
    
    if (role.isSystem) {
      return res.status(403).json({ error: 'Cannot modify permissions of system roles' });
    }

    // Validar permís
    const permission = await Permission.findById(permissionId);
    if (!permission) return res.status(404).json({ error: 'Permission not found' });

    await role.addPermission(permissionId);
    // Tornem a poblar per retornar l'estat actualitzat
    await role.populate('permissions');
    
    res.json(role);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 6b. Eliminar permís de rol
exports.removePermissionFromRole = async (req, res) => {
  try {
    const { permissionId } = req.params; // O del body, però DELETE sol usar URL params
    const role = await Role.findById(req.params.id);

    if (!role) return res.status(404).json({ error: 'Role not found' });

    if (role.isSystem) {
      return res.status(403).json({ error: 'Cannot modify permissions of system roles' });
    }

    await role.removePermission(permissionId);
    await role.populate('permissions');

    res.json(role);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
