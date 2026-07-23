import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const org = await prisma.organization.upsert({
    where: { id: "demo-org" },
    update: {},
    create: { id: "demo-org", name: "HR Suite Pro" },
  });

  const hashed = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@hrsuite.com" },
    update: {},
    create: {
      email: "admin@hrsuite.com",
      password: hashed,
      name: "Sarah Mitchell",
      role: "admin",
      position: "HR Admin",
      organizationId: org.id,
    },
  });

  const employees = [
    { name: "Alex Johnson", email: "alex.j@company.com", department: "Engineering", position: "Senior Developer", location: "San Francisco" },
    { name: "Maria Garcia", email: "maria.g@company.com", department: "Sales", position: "Sales Manager", location: "New York" },
    { name: "David Chen", email: "david.c@company.com", department: "Engineering", position: "Tech Lead", location: "Seattle", status: "remote" },
    { name: "Sarah Williams", email: "sarah.w@company.com", department: "Marketing", position: "Marketing Director", location: "San Francisco" },
    { name: "James Wilson", email: "james.w@company.com", department: "Finance", position: "Financial Analyst", location: "Chicago", status: "on_leave" },
    { name: "Emily Brown", email: "emily.b@company.com", department: "HR", position: "HR Coordinator", location: "San Francisco" },
    { name: "Michael Lee", email: "michael.l@company.com", department: "Operations", position: "Operations Manager", location: "Austin" },
    { name: "Jessica Martinez", email: "jessica.m@company.com", department: "Engineering", position: "UX Designer", location: "Remote", status: "remote" },
    { name: "Robert Taylor", email: "robert.t@company.com", department: "Sales", position: "Account Executive", location: "New York" },
    { name: "Amanda Clark", email: "amanda.c@company.com", department: "Marketing", position: "Content Strategist", location: "San Francisco", status: "on_leave" },
    { name: "Kevin White", email: "kevin.w@company.com", department: "Engineering", position: "DevOps Engineer", location: "Seattle" },
    { name: "Lisa Anderson", email: "lisa.a@company.com", department: "Finance", position: "Senior Accountant", location: "Chicago" },
  ];

  const defaultBalances = [
    { leaveType: "annual", total: 20 },
    { leaveType: "sick", total: 12 },
    { leaveType: "personal", total: 5 },
    { leaveType: "comp_off", total: 3 },
  ];

  for (const emp of employees) {
    const empHashed = await bcrypt.hash("employee123", 12);
    const user = await prisma.user.upsert({
      where: { email: emp.email },
      update: {},
      create: {
        ...emp,
        password: empHashed,
        role: "employee",
        organizationId: org.id,
        status: emp.status || "active",
      },
    });

    for (const bal of defaultBalances) {
      await prisma.leaveBalance.upsert({
        where: { userId_leaveType: { userId: user.id, leaveType: bal.leaveType } },
        update: {},
        create: { userId: user.id, leaveType: bal.leaveType, total: bal.total, used: 0 },
      });
    }
  }

  // Leave balances for admin too
  for (const bal of defaultBalances) {
    await prisma.leaveBalance.upsert({
      where: { userId_leaveType: { userId: admin.id, leaveType: bal.leaveType } },
      update: {},
      create: { userId: admin.id, leaveType: bal.leaveType, total: bal.total, used: 0 },
    });
  }

  // Activity logs for dashboard
  const allUsers = await prisma.user.findMany({ where: { organizationId: org.id } });
  const actions = ["leave_applied", "clocked_in", "clocked_out", "expense_submitted", "profile_updated", "timesheet_approved"];
  for (let i = 0; i < 10; i++) {
    const u = allUsers[Math.floor(Math.random() * allUsers.length)];
    await prisma.activityLog.create({
      data: { userId: u.id, action: actions[i % actions.length], createdAt: new Date(Date.now() - i * 3600000 * 2) },
    });
  }

  // Schedule
  await prisma.schedule.createMany({
    data: [
      { organizationId: org.id, title: "Team Standup", startTime: new Date(new Date().setHours(9, 0, 0, 0)) },
      { organizationId: org.id, title: "Performance Review — Alex J.", startTime: new Date(new Date().setHours(11, 0, 0, 0)) },
      { organizationId: org.id, title: "New Hire Orientation", startTime: new Date(new Date().setHours(14, 0, 0, 0)) },
      { organizationId: org.id, title: "Payroll Processing", startTime: new Date(new Date().setHours(16, 0, 0, 0)) },
    ],
  });

  console.log("Seed complete");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
