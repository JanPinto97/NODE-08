require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Role = require('./models/Role');

const createAdmin = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ex8';
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to DB');

    // 1. Find Admin Role
    const adminRole = await Role.findOne({ name: 'admin' });
    if (!adminRole) {
      console.error('❌ Admin role not found. Run seeds first.');
      process.exit(1);
    }

    // 2. Check if admin user exists
    let adminUser = await User.findOne({ username: 'admin' });
    
    if (adminUser) {
      console.log('⚠️ Admin user already exists. Resetting roles...');
      adminUser.roles = [adminRole._id];
      // adminUser.password = 'admin123'; // Optional: reset password
      await adminUser.save();
      console.log('✅ Admin user updated with admin role.');
    } else {
      console.log('🌱 Creating admin user...');
      adminUser = new User({
        username: 'admin',
        email: 'admin@system.com',
        password: 'admin123', // In real app, hash this!
        roles: [adminRole._id]
      });
      await adminUser.save();
      console.log('✅ Admin user created.');
    }

    console.log('\n🔐 ADMIN CREDENTIALS:');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('Email: admin@system.com');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
