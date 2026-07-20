// Run with: npm run seed
// Creates a default admin account for first-time setup.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const existingAdmin = await User.findOne({ role: 'admin' });
  if (existingAdmin) {
    console.log('An admin user already exists:', existingAdmin.email);
    process.exit(0);
  }

  const admin = await User.create({
    name: 'Admin',
    email: 'admin@taskmanager.com',
    password: 'Admin@123',
    role: 'admin',
    isVerified: true,
  });

  console.log('Admin user created:');
  console.log('  Email:', admin.email);
  console.log('  Password: Admin@123');
  console.log('  Please change this password after first login.');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
