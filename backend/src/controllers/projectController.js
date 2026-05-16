import prisma from '../config/prisma.js';
import { AppError, asyncHandler } from '../utils/errors.js';

const projectInclude = {
  owner: { select: { id: true, name: true, email: true } },
  members: {
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: { joinedAt: 'asc' },
  },
  _count: { select: { tasks: true } },
};

export const listProjects = asyncHandler(async (req, res) => {
  const memberships = await prisma.projectMember.findMany({
    where: { userId: req.user.id },
    include: {
      project: {
        include: {
          owner: { select: { id: true, name: true } },
          _count: { select: { tasks: true, members: true } },
        },
      },
    },
    orderBy: { joinedAt: 'desc' },
  });

  const projects = memberships.map((m) => ({
    ...m.project,
    myRole: m.role,
  }));

  res.json({ projects });
});

export const createProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  const project = await prisma.$transaction(async (tx) => {
    const created = await tx.project.create({
      data: {
        name,
        description: description || null,
        ownerId: req.user.id,
        members: {
          create: {
            userId: req.user.id,
            role: 'ADMIN',
          },
        },
      },
      include: projectInclude,
    });
    return created;
  });

  res.status(201).json({ project: { ...project, myRole: 'ADMIN' } });
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({
    where: { id: req.params.id },
    include: projectInclude,
  });

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  res.json({
    project: {
      ...project,
      myRole: req.membership.role,
    },
  });
});

export const updateProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  const project = await prisma.project.update({
    where: { id: req.params.id },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description: description || null }),
    },
    include: projectInclude,
  });

  res.json({ project: { ...project, myRole: req.membership.role } });
});

export const deleteProject = asyncHandler(async (req, res) => {
  if (req.project.ownerId !== req.user.id) {
    throw new AppError('Only the project owner can delete the project', 403);
  }

  await prisma.project.delete({ where: { id: req.params.id } });
  res.json({ message: 'Project deleted successfully' });
});
