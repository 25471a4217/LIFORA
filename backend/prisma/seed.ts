import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@lifora.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

  // Seed Admin
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: 'ADMIN', status: 'ACTIVE' },
    create: {
      email: adminEmail,
      name: 'Dr. Vikram Malhotra',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
      profession: 'Head of Academics & Life OS Admin'
    }
  });

  // Seed Super Admin
  const superAdminEmail = process.env.SUPER_ADMIN_EMAIL || 'superadmin@lifora.com';
  const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123';
  const superAdminPasswordHash = await bcrypt.hash(superAdminPassword, 10);

  await prisma.user.upsert({
    where: { email: superAdminEmail },
    update: { role: 'SUPER_ADMIN', status: 'ACTIVE' },
    create: {
      email: superAdminEmail,
      name: 'Priya Sen',
      passwordHash: superAdminPasswordHash,
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      profession: 'Chief Administrator'
    }
  });

  // Seed Students
  const studentPasswordHash = await bcrypt.hash('Student@123', 10);

  const student1 = await prisma.user.upsert({
    where: { email: 'student@lifora.com' },
    update: { role: 'STUDENT', status: 'ACTIVE' },
    create: {
      email: 'student@lifora.com',
      name: 'Rahul Sharma',
      passwordHash: studentPasswordHash,
      role: 'STUDENT',
      status: 'ACTIVE',
      college: 'IIT Delhi',
      branch: 'Computer Science',
      year: 'Year 3',
      skills: ['Python', 'React', 'Data Structures', 'Machine Learning'],
      availableDailyMinutes: 180,
      onboardingCompleted: true
    }
  });

  const student2 = await prisma.user.upsert({
    where: { email: 'asmitha@lifora.com' },
    update: { role: 'STUDENT', status: 'ACTIVE' },
    create: {
      email: 'asmitha@lifora.com',
      name: 'Asmitha Patel',
      passwordHash: studentPasswordHash,
      role: 'STUDENT',
      status: 'ACTIVE',
      college: 'Stanford University',
      branch: 'AI & Data Science',
      year: 'Year 4',
      skills: ['Python', 'Prompt Engineering', 'Quantum Computing', 'AI & Machine Learning'],
      availableDailyMinutes: 150,
      onboardingCompleted: true
    }
  });

  // Seed Focus Topics Library
  const topics = [
    { name: 'Education', description: 'Core academic study, coursework & lecture mastery', icon: '🎓' },
    { name: 'Coding', description: 'Software development, full stack, algorithms and system design', icon: '💻' },
    { name: 'AI & Machine Learning', description: 'Deep learning, prompt engineering, LLMs and neural architectures', icon: '🧠' },
    { name: 'Sports', description: 'Physical training, athletics, endurance and wellness', icon: '⚡' },
    { name: 'Career', description: 'Interview preparation, resume building, internships and job search', icon: '🚀' },
    { name: 'Communication', description: 'Public speaking, negotiation, technical writing and leadership', icon: '🗣️' },
    { name: 'Projects', description: 'Hands-on capstone builds, research projects and hackathons', icon: '🛠️' },
    { name: 'Government Exams', description: 'Civil services, aptitude, competitive exam prep', icon: '🏛️' },
    { name: 'Skills', description: 'Design thinking, creative arts, cloud architectures and soft skills', icon: '✨' }
  ];

  for (const t of topics) {
    await prisma.focusTopicLibrary.upsert({
      where: { name: t.name },
      update: { description: t.description, icon: t.icon, status: 'ACTIVE' },
      create: { name: t.name, description: t.description, icon: t.icon, status: 'ACTIVE' }
    });
  }

  console.log('✅ Seeding completed: Admin, SuperAdmin, Students, FocusTopics seeded.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
