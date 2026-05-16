import prisma from '../config/prisma.js';
import { AppError } from '../utils/errors.js';

export async function loadProjectMembership(req, res, next) {
  const projectId = req.params.projectId || req.params.id;
  if (!projectId) {
    return next(new AppError('Project ID required', 400));
  }

  const membership = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId: req.user.id,
      },
    },
    include: {
      project: {
        select: { id: true, name: true, ownerId: true },
      },
    },
  });

  if (!membership) {
    return next(new AppError('You do not have access to this project', 403));
  }

  req.membership = membership;
  req.project = membership.project;
  req.isAdmin = membership.role === 'ADMIN';
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.isAdmin) {
    return next(new AppError('Admin access required', 403));
  }
  next();
}

export async function loadTaskWithAccess(req, res, next) {
  const taskId = req.params.taskId || req.params.id;
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      project: { select: { id: true, name: true, ownerId: true } },
      assignee: { select: { id: true, name: true, email: true } },
      createdBy: { select: { id: true, name: true, email: true } },
    },
  });

  if (!task) {
    return next(new AppError('Task not found', 404));
  }

  const membership = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: {
        projectId: task.projectId,
        userId: req.user.id,
      },
    },
  });

  if (!membership) {
    return next(new AppError('You do not have access to this task', 403));
  }

  req.task = task;
  req.membership = membership;
  req.isAdmin = membership.role === 'ADMIN';
  next();
}
