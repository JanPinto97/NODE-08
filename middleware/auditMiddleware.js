const AuditLog = require('../models/AuditLog');

const auditMiddleware = (req, res, next) => {
  // Capturem l'inici de la petició per calcular temps si calgués, 
  // però aquí ens centrem en el resultat final.

  // Hook a l'esdeveniment 'finish' de la resposta
  // S'executa quan la resposta ja s'ha enviat al client
  res.on('finish', async () => {
    try {
      // 1. Filtrar què auditem
      const isSensitiveRead = req.method === 'GET' && req.originalUrl.startsWith('/api/admin');
      const isWriteAction = ['POST', 'PUT', 'DELETE'].includes(req.method);
      const isAccessDenied = res.statusCode === 403;

      // Si no és cap dels casos anteriors, ignorem (ex: GET públics)
      if (!isSensitiveRead && !isWriteAction && !isAccessDenied) {
        return;
      }

      // 2. Extreure informació
      const userId = req.user ? req.user._id : null;
      
      // Intentem deduir l'acció. 
      // Si el controlador o checkPermission ha deixat un hint a req.auditAction, l'usem.
      // Si no, usem Mètode + URL.
      const action = req.auditAction || `${req.method} ${req.originalUrl}`;

      // Deduir recurs i tipus
      // Assumim estructura /api/resourceType/resourceId
      const pathParts = req.originalUrl.split('/').filter(p => p !== '');
      // Normalment: ['api', 'tasks', '123']
      
      let resourceType = 'system';
      let resource = null;

      if (pathParts.length > 1) {
        resourceType = pathParts[1]; // 'tasks', 'users', etc.
        if (pathParts.length > 2) {
          resource = pathParts[2]; // ID potencial
        }
      }

      // Determinar status i missatge
      const status = (res.statusCode >= 200 && res.statusCode < 300) ? 'success' : 'error';
      
      let errorMessage = null;
      if (status === 'error') {
        errorMessage = `HTTP ${res.statusCode}`;
        if (isAccessDenied) {
          errorMessage = 'Access Denied (403)';
        }
      }

      // 3. Registrar a AuditLog
      // Només si tenim usuari o si és un error crític d'autenticació/autorització que volem traçar
      // En aquest cas, traçarem tot el que compleixi els filtres, tingui user o no (ex: intent sense login 403)
      
      await AuditLog.log({
        userId, // Pot ser null si falla auth, però AuditLog.js demana required: true. 
                // Si falla auth (401/403 sense user), potser no podem guardar-ho igual. 
                // PERÒ, el requisit diu "intents denegats (403)". 
                // Si el model AuditLog té userId required, necessitem un usuari.
                // Si req.user no existeix, no podem guardar a Mongo si l'schema ho obliga.
                // Assumim que per accions autènticades req.user existeix. 
                // Si és un 403 per falta de permís, req.user EXISTEIX.
        action,
        resource,
        resourceType,
        status,
        changes: req.body, // Opcional: guardar el body de la petició en accions d'escriptura (compte amb passwords)
        errorMessage
      }, req);

    } catch (error) {
      // Mai volem que l'auditoria trenqui l'app, així que capturem l'error intern silenciosament o a consola
      console.error('Audit Middleware Failure:', error);
    }
  });

  next();
};

module.exports = auditMiddleware;
