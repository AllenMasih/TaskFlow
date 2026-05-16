import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('Password1', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: {
      name: 'Alex Admin',
      email: 'admin@demo.com',
      password,
    },
  });

  const member = await prisma.user.upsert({
    where: { email: 'member@demo.com' },
    update: {},
    create: {
      name: 'Sam Member',
      email: 'member@demo.com',
      password,
    },
  });

  const project = await prisma.project.upsert({
    where: { id: 'seed-project-1' },
    update: {},
    create: {
      id: 'seed-project-1',
      name: 'Product Launch',
      description: 'Q2 launch coordination for the new dashboard',
      ownerId: admin.id,
      members: {
        create: [
          { userId: admin.id, role: 'ADMIN' },
          { userId: member.id, role: 'MEMBER' },
        ],
      },
    },
  });

  const dueSoon = new Date();
  dueSoon.setDate(dueSoon.getDate() + 2);

  const overdue = new Date();
  overdue.setDate(overdue.getDate() - 3);

  await prisma.task.deleteMany({ where: { projectId: project.id } });

  await prisma.task.createMany({
    data: [
      {
        projectId: project.id,
        title: 'Design system audit',
        description: 'Review components and tokens before launch',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: dueSoon,
        assigneeId: member.id,
        createdById: admin.id,
      },
      {
        projectId: project.id,
        title: 'API documentation',
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: overdue,
        assigneeId: admin.id,
        createdById: admin.id,
      },
      {
        projectId: project.id,
        title: 'Stakeholder demo prep',
        status: 'DONE',
        priority: 'URGENT',
        assigneeId: admin.id,
        createdById: admin.id,
      },
      {
        projectId: project.id,
        title: 'QA regression pass',
        status: 'TODO',
        priority: 'HIGH',
        dueDate: dueSoon,
        assigneeId: member.id,
        createdById: member.id,
      },
    ],
  });

  console.log('Seed complete');
  console.log('  admin@demo.com / Password1');
  console.log('  member@demo.com / Password1');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
