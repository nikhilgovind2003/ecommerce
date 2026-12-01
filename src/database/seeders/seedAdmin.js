// Run with `npm run seed:admin`. Creates the first admin account from the ADMIN_* values in .env.
import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/userModel.js';
import { hashPassword } from '../../utils/password.js';

(async function () {
  const { DATABASE_URL, ADMIN_NAME = 'Admin', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
    process.exit(1);
  }
  await mongoose.connect(DATABASE_URL);
  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (existing) {
    console.log(`User ${ADMIN_EMAIL} already exists (role: ${existing.role})`);
  } else {
    await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: await hashPassword(ADMIN_PASSWORD), role: 'admin' });
    console.log(`Admin ${ADMIN_EMAIL} created`);
  }
  await mongoose.disconnect();
})().catch(function (err) {
  console.error(err.message);
  process.exit(1);
});
