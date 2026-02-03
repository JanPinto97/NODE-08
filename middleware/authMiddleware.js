const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader) {
      // Si no hi ha capçalera, no autenticat.
      // Per algunes rutes públiques això és okay, però per les protegides saltarà al checkPermission
      // Deixem passar sense req.user
      return next();
    }

    const token = authHeader.replace('Bearer ', '');
    if (!token) return next();

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const user = await User.findById(decoded.userId);

    if (!user) {
      throw new Error();
    }

    req.user = user;
    next();
  } catch (error) {
    // Si el token és invàlid, deixem sense req.user o retornem error 401?
    // Si retornem error 401 aquí, bloquem rutes públiques si envien token dolent.
    // Millor: Si envien token i és dolent -> 401.
    res.status(401).json({ error: 'Please authenticate.' });
  }
};

module.exports = authMiddleware;
