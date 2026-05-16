import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} from '../controllers/projectController.js';
import {
  addMember,
  listMembers,
  removeMember,
  updateMemberRole,
} from '../controllers/memberController.js';
import { createTask, deleteTask, getTask, listTasks, updateTask } from '../controllers/taskController.js';
import { authenticate } from '../middleware/auth.js';
import { loadProjectMembership, loadTaskWithAccess, requireAdmin } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import {
  idParam,
  memberRoleRules,
  memberRules,
  projectIdParam,
  projectRules,
  projectUpdateRules,
  taskIdParam,
  taskRules,
} from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', listProjects);
router.post('/', projectRules, validate, createProject);

router.get('/:id', idParam, validate, loadProjectMembership, getProject);
router.patch('/:id', idParam, validate, loadProjectMembership, requireAdmin, projectUpdateRules, validate, updateProject);
router.delete('/:id', idParam, validate, loadProjectMembership, requireAdmin, deleteProject);

router.get('/:projectId/members', projectIdParam, validate, loadProjectMembership, listMembers);
router.post('/:projectId/members', projectIdParam, validate, loadProjectMembership, requireAdmin, memberRules, validate, addMember);
router.patch(
  '/:projectId/members/:userId',
  projectIdParam,
  validate,
  loadProjectMembership,
  requireAdmin,
  memberRoleRules,
  validate,
  updateMemberRole
);
router.delete(
  '/:projectId/members/:userId',
  projectIdParam,
  validate,
  loadProjectMembership,
  removeMember
);

router.get('/:projectId/tasks', projectIdParam, validate, loadProjectMembership, listTasks);
router.post('/:projectId/tasks', projectIdParam, validate, loadProjectMembership, taskRules, validate, createTask);

router.get('/:projectId/tasks/:taskId', projectIdParam, taskIdParam, validate, loadTaskWithAccess, getTask);
router.patch('/:projectId/tasks/:taskId', projectIdParam, taskIdParam, validate, loadTaskWithAccess, taskRules, validate, updateTask);
router.delete('/:projectId/tasks/:taskId', projectIdParam, taskIdParam, validate, loadTaskWithAccess, deleteTask);

export default router;
