// Input rules for the category endpoints.
import { body, query } from 'express-validator';

const parentField = body('parent')
  .optional({ values: 'null' })
  .isMongoId()
  .withMessage('parent must be a valid category id or null');

export const createRules = [
  body('name').isString().withMessage('Name is required').bail().trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('description').optional().isString().isLength({ max: 500 }),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  parentField,
];

export const updateRules = [
  body('name').optional().isString().withMessage('Name must be text').bail().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 100 }),
  body('description').optional().isString().isLength({ max: 500 }),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  parentField,
];

export const listRules = [
  query('parent')
    .optional()
    .custom(function (v) { return v === 'null' || /^[a-f\d]{24}$/i.test(v); })
    .withMessage('parent must be a category id or "null"'),
];
