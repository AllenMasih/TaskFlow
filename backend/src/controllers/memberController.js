import prisma from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';

export const listMembers = asyncHandler(async (req, res) => {
  const members = await prisma.projectMember.findMany({
    where: { projectId: req.params.projectId },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: [{ role: 'asc' }, { joinedAt: 'asc' }],
  });

  res.json({ members });
});

export const addMember = asyncHandler(async (req, res) => {
  const { email, role = 'MEMBER' } = req.body;
  const projectId = req.params.projectId;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError('No user found with this email. They must sign up first.', 404);
  }

  const existing = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId: user.id } },
  });
  if (existing) {
    throw new AppError('User is already a member of this project', 409);
  }

  if (role === 'ADMIN' && req.project.ownerId !== req.user.id) {
    throw new AppError('Only the project owner can assign admin role', 403);
  }

  const member = await prisma.projectMember.create({
    data: { projectId, userId: user.id, role },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  res.status(201).json({ member });
});

export const updateMemberRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const { projectId, userId } = req.params;

  if (!['ADMIN', 'MEMBER'].includes(role)) {
    throw new AppError('Invalid role', 400);
  }

  if (req.project.ownerId === userId) {
    throw new AppError('Cannot change the project owner role', 400);
  }

  if (role === 'ADMIN' && req.project.ownerId !== req.user.id) {
    throw new AppError('Only the project owner can promote to admin', 403);
  }

  const member = await prisma.projectMember.update({
    where: { projectId_userId: { projectId, userId } },
    data: { role },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  res.json({ member });
});

export const removeMember = asyncHandler(async (req, res) => {
  const { projectId, userId } = req.params;

  if (req.project.ownerId === userId) {
    throw new AppError('Cannot remove the project owner', 400);
  }

  const isSelf = userId === req.user.id;
  if (!req.isAdmin && !isSelf) {
    throw new AppError('Only admins can remove other members', 403);
  }

  await prisma.projectMember.delete({
    where: { projectId_userId: { projectId, userId } },
  });

  res.json({ message: 'Member removed successfully' });
});
