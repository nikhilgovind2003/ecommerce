// Input rules for register and login.
import { body } from 'express-validator';

// isString() comes first: the other checks and sanitizers would turn numbers, arrays or objects into text.
export const registerRules = [
  body('name').isString().withMessage('Name is required').bail().trim().notEmpty().withMessage('Name is required'),
  body('email').isString().withMessage('Valid email required').bail().isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isString().withMessage('Password must be text').bail().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

export const loginRules = [
  body('email').isString().withMessage('Valid email required').bail().isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isString().withMessage('Password is required').bail().notEmpty().withMessage('Password is required'),
];
