import prisma from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';

const taskSelect = {
  assignee: { select: { id: true, name: true, email: true } },
  createdBy: { select: { id: true, name: true, email: true } },
};

async function validateAssignee(projectId, assigneeId) {
  if (!assigneeId) return;
  const member = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId: assigneeId } },
  });
  if (!member) {
    throw new AppError('Assignee must be a project member', 400);
  }
}

export const listTasks = asyncHandler(async (req, res) => {
  const { status, assigneeId, priority } = req.query;
  const projectId = req.params.projectId;

  const where = {
    projectId,
    ...(status && { status }),
    ...(assigneeId && { assigneeId }),
    ...(priority && { priority }),
  };

  const tasks = await prisma.task.findMany({
    where,
    include: taskSelect,
    orderBy: [{ dueDate: 'asc' }, { priority: 'desc' }, { createdAt: 'desc' }],
  });

  res.json({ tasks });
});

export const createTask = asyncHandler(async (req, res) => {
  const projectId = req.params.projectId;
  const { title, description, status, priority, dueDate, assigneeId } = req.body;

  await validateAssignee(projectId, assigneeId);

  const task = await prisma.task.create({
    data: {
      projectId,
      title,
      description: description || null,
      status: status || 'TODO',
      priority: priority || 'MEDIUM',
      dueDate: dueDate ? new Date(dueDate) : null,
      assigneeId: assigneeId || null,
      createdById: req.user.id,
    },
    include: taskSelect,
  });

  res.status(201).json({ task });
});

export const getTask = asyncHandler(async (req, res) => {
  res.json({ task: req.task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = req.task;
  const { title, description, status, priority, dueDate, assigneeId } = req.body;

  const isAssignee = task.assigneeId === req.user.id;
  const canEditAll = req.isAdmin || task.createdById === req.user.id;

  if (!canEditAll && !isAssignee) {
    throw new AppError('You can only update tasks you created, are assigned to, or as admin', 403);
  }

  if (assigneeId !== undefined && !req.isAdmin && task.createdById !== req.user.id) {
    throw new AppError('Only admins or task creators can reassign tasks', 403);
  }

  if (assigneeId) {
    await validateAssignee(task.projectId, assigneeId);
  }

  const updated = await prisma.task.update({
    where: { id: task.id },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description: description || null }),
      ...(status !== undefined && { status }),
      ...(priority !== undefined && { priority }),
      ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      ...(assigneeId !== undefined && { assigneeId: assigneeId || null }),
    },
    include: taskSelect,
  });

  res.json({ task: updated });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = req.task;
  if (!req.isAdmin && task.createdById !== req.user.id) {
    throw new AppError('Only admins or task creators can delete tasks', 403);
  }

  await prisma.task.delete({ where: { id: task.id } });
  res.json({ message: 'Task deleted successfully' });
});
