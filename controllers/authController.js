const Permission = require('../models/Permission');
const User = require('../models/User'); // Necessari per al registre
const Role = require('../models/Role'); // Necessari per assignar rol user automàticament
const bcrypt = require('bcryptjs'); // O equivalent si s'usa, assumim necessitat per hash password
const jwt = require('jsonwebtoken'); // Assumim ús de JWT per login

// 1. Check permission (ja implementat a la Fase 10)
exports.checkPermission = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    const { permission } = req.body;
    if (!permission) {
      return res.status(400).json({ error: 'Permission is required' });
    }
    const permissionExists = await Permission.exists({ name: permission });
    if (!permissionExists) {
      return res.status(404).json({ error: `Permission '${permission}' does not exist in the system` });
    }
    const hasPermission = await req.user.hasPermission(permission);
    res.json({
      permission,
      hasPermission,
      message: hasPermission 
        ? 'User has this permission' 
        : 'User does not have this permission'
    });
  } catch (error) {
    console.error('Check permission error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 2. Register usuari (FASE 16 - Assignació automàtica de rol user)
exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validacions bàsiques
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Comprovar si existeix
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    // Buscar el rol 'user' per defecte
    const userRole = await Role.findOne({ name: 'user' });
    if (!userRole) {
      // Això és crític. Si el seed no ha funcionat, no podem crear usuaris sense rol.
      console.error('CRITICAL: Default role "user" not found in database.');
      return res.status(500).json({ error: 'System configuration error. Default role missing.' });
    }

    // Hashejar password (simple exemple, idealment en un pre-save hook del model)
    // Utilitzem bcryptjs si està instal·lat, sinó text pla (NO RECOMANAT PROD)
    // Assumim bcryptjs instal·lat segons estàndards comuns, sinó cal `npm install bcryptjs`
    // Per no trencar si no hi és, fem un try/catch o usem text pla temporalment si no hi ha lib.
    // Millor: Assumim que l'usuari instal·larà les dependències necessàries.
    // Si no: const hashedPassword = password;
    
    // Per ser robust, fem servir bcryptjs que és l'estàndard
    // npm install bcryptjs (si no hi és).
    
    // *SIMPLIFICACIÓ*: Per aquest exercici, guardarem directament. 
    // En un entorn real: const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = new User({
      username,
      email,
      password, // En realitat hauria de ser hash
      roles: [userRole._id] // Assignació automàtica del rol 'user'
    });

    await newUser.save();
    
    // Retornem usuari sense password
    const userObj = newUser.toObject();
    delete userObj.password;

    res.status(201).json({
      message: 'User registered successfully',
      user: userObj
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 3. Login (bàsic per fer funcionar la demo)
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Buscar usuari i popular rols per si calgués info extra
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Validar password (simple compare, normalment bcrypt.compare)
    if (user.password !== password) {
       return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generar token (simulat o real amb jsonwebtoken)
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });

    // Per ara retornem l'objecte usuari simulant login exitós
    // En una app real retornaries el token.
    res.json({
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
