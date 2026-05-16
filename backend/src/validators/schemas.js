import { body, param } from 'express-validator';

export const signupRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/\d/)
    .withMessage('Password must contain a number'),
];

export const loginRules = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const projectRules = [
  body('name').trim().notEmpty().withMessage('Project name is required').isLength({ max: 120 }),
  body('description').optional().trim().isLength({ max: 2000 }),
];

export const projectUpdateRules = [
  body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty').isLength({ max: 120 }),
  body('description').optional().trim().isLength({ max: 2000 }),
];

export const taskRules = [
  body('title').trim().notEmpty().withMessage('Task title is required').isLength({ max: 200 }),
  body('description').optional().trim().isLength({ max: 5000 }),
  body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'DONE']),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  body('dueDate').optional({ values: 'null' }).isISO8601().withMessage('Invalid due date'),
  body('assigneeId').optional({ values: 'null' }).isString(),
];

export const memberRules = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('role').optional().isIn(['ADMIN', 'MEMBER']),
];

export const memberRoleRules = [
  body('role').isIn(['ADMIN', 'MEMBER']).withMessage('Role must be ADMIN or MEMBER'),
];

export const idParam = [param('id').notEmpty().withMessage('ID is required')];
export const projectIdParam = [param('projectId').notEmpty().withMessage('Project ID is required')];
export const taskIdParam = [param('taskId').notEmpty().withMessage('Task ID is required')];
