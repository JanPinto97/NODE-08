const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    ref: 'User'
  },
  action: {
    type: String,
    required: true
  },
  resource: {
    type: String // ID del recurs com a string per flexibilitat
  },
  resourceType: {
    type: String, // 'task', 'user', 'role', etc.
  },
  status: {
    type: String,
    enum: ['success', 'error'],
    required: true
  },
  changes: {
    type: mongoose.Schema.Types.Mixed // Per guardar objectes JSON flexibles
  },
  errorMessage: {
    type: String
  },
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now,
    immutable: true // Assegura que no es pugui canviar
  }
});

// Mètode estàtic principal per registrar una acció
auditLogSchema.statics.log = async function(data, req = null) {
  const {
    userId,
    action,
    resource,
    resourceType,
    status,
    changes,
    errorMessage
  } = data;

  let ipAddress = null;
  let userAgent = null;

  if (req) {
    ipAddress = req.ip || req.connection?.remoteAddress;
    userAgent = req.get ? req.get('User-Agent') : req.headers?.['user-agent'];
  }

  const logEntry = new this({
    userId,
    action,
    resource,
    resourceType,
    status,
    changes,
    errorMessage,
    ipAddress,
    userAgent
  });

  return logEntry.save();
};

// Mètode per obtenir historial d'usuari
auditLogSchema.statics.getByUser = function(userId, limit = 50, offset = 0) {
  return this.find({ userId })
    .sort({ timestamp: -1 })
    .skip(offset)
    .limit(limit);
};

// Mètode per obtenir historial per acció
auditLogSchema.statics.getByAction = function(action, limit = 50, offset = 0) {
  return this.find({ action })
    .sort({ timestamp: -1 })
    .skip(offset)
    .limit(limit);
};

// Mètode base per estadístiques (ampliable)
auditLogSchema.statics.getStats = async function() {
  const totalActions = await this.countDocuments();
  const errorCount = await this.countDocuments({ status: 'error' });
  const successCount = await this.countDocuments({ status: 'success' });
  
  // Exemple bàsic de top actions
  const topActions = await this.aggregate([
    { $group: { _id: "$action", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 }
  ]);

  return {
    totalActions,
    successRate: totalActions > 0 ? (successCount / totalActions) * 100 : 0,
    errorCount,
    topActions
  };
};

module.exports = mongoose.model('AuditLog', auditLogSchema);
