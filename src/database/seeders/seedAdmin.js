// Runs on every server start. Creates the first admin account from the ADMIN_* values in .env, if it is missing.
import { validationResult } from 'express-validator';
import User from '../models/userModel.js';
import { registerRules } from '../../modules/auth/authValidators.js';
import { hashPassword } from '../../utils/password.js';

export default async function ensureAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.log('ADMIN_EMAIL or ADMIN_PASSWORD is not set, skipping admin creation');
    return;
  }

  // Same rules as sign-up. They also normalize the email the way login does, so the admin can sign in.
  const req = { body: { name: ADMIN_NAME || 'Admin', email: ADMIN_EMAIL, password: ADMIN_PASSWORD } };
  for (const rule of registerRules) await rule.run(req);
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const reasons = errors.array().map(function (e) { return e.msg; }).join(', ');
    console.warn(`Admin not created, check the ADMIN_* values: ${reasons}`);
    return;
  }

  const { name, email, password } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    // Never promote: anyone could have registered this email through public sign-up.
    if (existing.role !== 'admin') console.warn(`Admin not created: ${email} already belongs to a ${existing.role}`);
    return;
  }

  try {
    await User.create({ name, email, password: await hashPassword(password), role: 'admin' });
    console.log(`Admin ${email} created`);
  } catch (err) {
    // 11000 = duplicate email: another instance starting at the same time created it first.
    if (err.code !== 11000) throw err;
  }
}
