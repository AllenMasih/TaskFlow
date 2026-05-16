import prisma from '../config/prisma.js';
import { asyncHandler } from '../utils/errors.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);

  const memberships = await prisma.projectMember.findMany({
    where: { userId },
    select: { projectId: true },
  });
  const projectIds = memberships.map((m) => m.projectId);

  if (projectIds.length === 0) {
    return res.json({
      stats: {
        totalTasks: 0,
        myTasks: 0,
        overdue: 0,
        dueToday: 0,
        byStatus: { TODO: 0, IN_PROGRESS: 0, DONE: 0 },
      },
      recentTasks: [],
      overdueTasks: [],
      projects: [],
    });
  }

  const [totalTasks, myTasks, overdue, dueToday, statusGroups, recentTasks, overdueTasks, projects] =
    await Promise.all([
      prisma.task.count({ where: { projectId: { in: projectIds } } }),
      prisma.task.count({ where: { assigneeId: userId, projectId: { in: projectIds } } }),
      prisma.task.count({
        where: {
          projectId: { in: projectIds },
          status: { not: 'DONE' },
          dueDate: { lt: startOfDay },
        },
      }),
      prisma.task.count({
        where: {
          projectId: { in: projectIds },
          status: { not: 'DONE' },
          dueDate: { gte: startOfDay, lt: new Date(startOfDay.getTime() + 86400000) },
        },
      }),
      prisma.task.groupBy({
        by: ['status'],
        where: { projectId: { in: projectIds } },
        _count: { status: true },
      }),
      prisma.task.findMany({
        where: { projectId: { in: projectIds } },
        include: {
          project: { select: { id: true, name: true } },
          assignee: { select: { id: true, name: true } },
        },
        orderBy: { updatedAt: 'desc' },
        take: 8,
      }),
      prisma.task.findMany({
        where: {
          projectId: { in: projectIds },
          status: { not: 'DONE' },
          dueDate: { lt: startOfDay },
        },
        include: {
          project: { select: { id: true, name: true } },
          assignee: { select: { id: true, name: true } },
        },
        orderBy: { dueDate: 'asc' },
        take: 10,
      }),
      prisma.project.findMany({
        where: { id: { in: projectIds } },
        include: {
          _count: { select: { tasks: true, members: true } },
        },
        orderBy: { updatedAt: 'desc' },
        take: 6,
      }),
    ]);

  const byStatus = { TODO: 0, IN_PROGRESS: 0, DONE: 0 };
  statusGroups.forEach((g) => {
    byStatus[g.status] = g._count.status;
  });

  res.json({
    stats: {
      totalTasks,
      myTasks,
      overdue,
      dueToday,
      byStatus,
    },
    recentTasks,
    overdueTasks,
    projects,
  });
});
