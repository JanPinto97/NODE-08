const AuditLog = require('../models/AuditLog');

// 1. Obtenir tots els logs (amb filtres i paginació)
exports.getAuditLogs = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      userId, 
      action, 
      startDate, 
      endDate 
    } = req.query;

    const query = {};

    // Construcció dinàmica de filtres
    if (userId) query.userId = userId;
    if (action) query.action = action;
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const logs = await AuditLog.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .populate('userId', 'username email'); // Mostrar informació útil de l'usuari

    const count = await AuditLog.countDocuments(query);

    res.json({
      data: logs,
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit)
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2. Obtenir un log concret
exports.getAuditLogById = async (req, res) => {
  try {
    const log = await AuditLog.findById(req.params.id).populate('userId', 'username email');
    if (!log) {
      return res.status(404).json({ error: 'Audit log not found' });
    }
    res.json(log);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 3. Historial d'un usuari (reutilitza lògica filtres implícitament o explícitament)
exports.getUserHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    // Podríem cridar getAuditLogs internament, però per claredat ho fem directe aquí
    // ja que la ruta és específica per usuari.
    const query = { userId };

    const logs = await AuditLog.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const count = await AuditLog.countDocuments(query);

    res.json({
      data: logs,
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 4. Estadístiques d'auditoria
exports.getAuditStats = async (req, res) => {
  try {
    // Aprofitem el mètode estàtic del model si existeix, o ho fem aquí
    // El model AuditLog.js tenia un mètode getStats() definit a la Fase 3
    
    const stats = await AuditLog.getStats();
    
    // Si cal afegir més dades específiques del controller (ex: usuaris més actius)
    // podem fer una agregació extra aquí.
    
    const topUsers = await AuditLog.aggregate([
      { $group: { _id: "$userId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { // Lookup per obtenir noms d'usuari
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $project: {
          username: { $arrayElemAt: ["$user.username", 0] },
          count: 1
        }
      }
    ]);

    const recentErrors = await AuditLog.find({ status: 'error' })
      .sort({ timestamp: -1 })
      .limit(5)
      .select('action errorMessage timestamp');

    res.json({
      ...stats,
      topUsers,
      recentErrors
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
