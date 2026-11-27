require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const setupAdmin = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventpass_db';
  const email = (process.env.ADMIN_EMAIL || 'admin@eventpass.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'AdminSecurePass@2026';
  const name = process.env.ADMIN_NAME || 'Platform Administrator';

  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(uri);
    }

    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      existingAdmin.password = password; // pre('save') hashes password if modified
      existingAdmin.role = 'admin';
      existingAdmin.isActive = true;
      await existingAdmin.save();
      console.log(`[Admin Setup] Verified and synchronized admin account for ${email}.`);
      return existingAdmin;
    }

    const newAdmin = new User({
      name,
      email,
      password,
      role: 'admin',
      isActive: true
    });

    await newAdmin.save();
    console.log(`[Admin Setup] Created initial admin account successfully: ${email}`);
    return newAdmin;
  } catch (error) {
    console.error(`[Admin Setup Error] ${error.message}`);
    throw error;
  } finally {
    if (require.main === module && mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

if (require.main === module) {
  setupAdmin().then(() => process.exit(0)).catch(() => process.exit(1));
}

module.exports = setupAdmin;
