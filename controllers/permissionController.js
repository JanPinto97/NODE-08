const Permission = require('../models/Permission');

// 1. Crear permís
exports.createPermission = async (req, res) => {
  try {
    const { name, description, category, isSystem } = req.body;
    
    // El model ja gestiona la unicitat, però capturem error aquí per claredat
    const existing = await Permission.findOne({ name });
    if (existing) {
      return res.status(400).json({ error: 'Permission name already exists' });
    }

    const permission = await Permission.create({
      name,
      description,
      category,
      isSystem: isSystem || false
    });

    res.status(201).json(permission);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2. Llistar permisos (agrupats opcional, aquí llistem tots amb filtre per categoria si cal)
// Per complir "agrupats per categoria", podem fer-ho al client o retornar un objecte agrupat.
// Seguint pràctiques REST estàndard, sovint es retorna la llista plana i es filtra/ordena.
// Però el requisit diu "agrupats per categoria"
exports.getPermissions = async (req, res) => {
  try {
    const { groupBy } = req.query;

    if (groupBy === 'category') {
      const permissions = await Permission.aggregate([
        {
          $group: {
            _id: "$category",
            permissions: { $push: "$$ROOT" }
          }
        },
        { $sort: { _id: 1 } } // Ordenar categories alfabèticament
      ]);
      return res.json(permissions);
    }

    // Per defecte llista plana ordenada per nom
    const permissions = await Permission.find().sort({ category: 1, name: 1 });
    res.json(permissions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 3. Llistar categories úniques
exports.getCategories = async (req, res) => {
  try {
    const categories = await Permission.distinct('category');
    res.json(categories.sort());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 4. Actualitzar permís (Només descripció)
exports.updatePermission = async (req, res) => {
  try {
    const { id } = req.params;
    const { description } = req.body;

    const permission = await Permission.findById(id);
    if (!permission) {
      return res.status(404).json({ error: 'Permission not found' });
    }

    if (permission.isSystem) {
      // Nota: El requisit diu "NO permetre tocar permisos del sistema"
      // Potser referint-se a eliminar o canviar coses crítiques. 
      // Si la descripció es pot canviar, bé. Si no, retornem error.
      // Assumim protecció total per system permissions per seguretat.
      return res.status(403).json({ error: 'System permissions cannot be modified' });
    }

    // Només permetem actualitzar descripció
    permission.description = description || permission.description;
    await permission.save();

    res.json(permission);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 5. Eliminar permís
exports.deletePermission = async (req, res) => {
  try {
    const { id } = req.params;
    
    const permission = await Permission.findById(id);
    if (!permission) {
      return res.status(404).json({ error: 'Permission not found' });
    }

    if (permission.isSystem) {
      return res.status(403).json({ error: 'Cannot delete system permissions' });
    }

    await permission.deleteOne();
    res.json({ message: 'Permission deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
