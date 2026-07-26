import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const org = await prisma.organization.upsert({
    where: { id: "demo-org" },
    update: {},
    create: { id: "demo-org", name: "TENVIC Sports" },
  });

  const hashed = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@hrsuite.com" },
    update: {},
    create: {
      email: "admin@hrsuite.com",
      password: hashed,
      name: "Admin",
      role: "admin",
      position: "HR Admin",
      organizationId: org.id,
    },
  });

  const employees = [
    { name: "Neeraj N", email: "neeraj.n@tenvics.com", department: "Engineering", position: "Developer", location: "Remote" },
    { name: "Nikhil Krishna", email: "nikhil.k@tenvics.com", department: "Engineering", position: "Developer", location: "Remote" },
    { name: "Sibiya E", email: "sibiya.e@tenvics.com", department: "Engineering", position: "Developer", location: "Remote" },
    { name: "SathyaPriya S", email: "sathya.s@tenvics.com", department: "Engineering", position: "Developer", location: "Remote" },
    { name: "Raghav BS", email: "raghav.b@tenvics.com", department: "Engineering", position: "Developer", location: "Remote" },
    { name: "Santosh MV", email: "santosh.m@tenvics.com", department: "Engineering", position: "Developer", location: "Remote" },
    { name: "Shruthi", email: "shruthi@tenvics.com", department: "Engineering", position: "Developer", location: "Remote" },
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

  // OKRs
  if (allUsers.length > 0) {
    const quarters = ["Q1", "Q2", "Q3", "Q4"];
    const okrData = [
      { user: allUsers[0], title: "Improve API Response Times", desc: "Reduce average response time by 30%", kr: "[{\"title\":\"Reduce p95 latency to 200ms\",\"progress\":70},{\"title\":\"Implement caching layer\",\"progress\":40},{\"title\":\"Migrate to new DB cluster\",\"progress\":90}]" },
      { user: allUsers[2], title: "Scale Infrastructure", desc: "Prepare for 2x traffic growth", kr: "[{\"title\":\"Auto-scaling setup\",\"progress\":80},{\"title\":\"Load test complete\",\"progress\":60}]" },
      { user: allUsers[1], title: "Q3 Sales Target", desc: "Achieve $5M in new revenue", kr: "[{\"title\":\"Close top 5 deals\",\"progress\":50},{\"title\":\"Expand into APAC\",\"progress\":30}]" },
    ];
    for (const o of okrData) {
      await prisma.okr.upsert({
        where: { id: `${o.user.id}-okr-1` },
        update: {},
        create: { id: `${o.user.id}-okr-1`, userId: o.user.id, title: o.title, description: o.desc, keyResults: o.kr, quarter: quarters[new Date().getMonth() / 3 | 0], year: 2026, progress: Math.floor(Math.random() * 100) },
      });
    }
  }

  // Expenses
  const expenseCategories = ["Travel", "Office Supplies", "Software", "Food & Dining", "Equipment", "Transportation"];
  for (let i = 0; i < 8; i++) {
    const u = allUsers[i % allUsers.length];
    await prisma.expense.create({
      data: { userId: u.id, amount: Math.floor(Math.random() * 500) + 50, category: expenseCategories[i % expenseCategories.length], description: `${expenseCategories[i % expenseCategories.length]} expense`, status: i % 3 === 0 ? "approved" : i % 3 === 1 ? "rejected" : "pending", date: new Date(Date.now() - i * 86400000) },
    });
  }

  // Job Posts
  const jobData = [
    { title: "Senior React Developer", dept: "Engineering", loc: "San Francisco", desc: "Build next-gen UI components", req: "5+ years React experience" },
    { title: "Product Manager", dept: "Product", loc: "Remote", desc: "Drive product strategy", req: "3+ years PM experience" },
    { title: "Sales Executive", dept: "Sales", loc: "New York", desc: "Enterprise sales", req: "B2B sales experience" },
  ];
  for (const j of jobData) {
    const job = await prisma.jobPost.create({
      data: { organizationId: org.id, title: j.title, department: j.dept, location: j.loc, description: j.desc, requirements: j.req, salary: `$${(Math.floor(Math.random() * 80) + 80)}K` },
    });

    const candidateNames = ["Alice Miller", "Bob Turner", "Carol Davis", "Dan Wilson", "Eve Moore"];
    for (let k = 0; k < 3; k++) {
      const c = await prisma.candidate.create({
        data: { jobPostId: job.id, name: candidateNames[k], email: `${candidateNames[k].toLowerCase().replace(" ", ".")}@email.com`, stage: ["applied", "screening", "interview", "offer"][k], score: Math.floor(Math.random() * 40) + 60 },
      });
      if (k === 2) {
        await prisma.interview.create({
          data: { candidateId: c.id, interviewer: "Sarah Mitchell", type: "Technical", date: new Date(Date.now() + 86400000 * 3), duration: 60, status: "scheduled" },
        });
      }
    }
  }

  // Tickets (Helpdesk)
  const ticketSubjects = ["VPN access not working", "Need new laptop", "Password reset required", "Software license request", "Office access card issue"];
  for (let i = 0; i < 5; i++) {
    const u = allUsers[i % allUsers.length];
    await prisma.ticket.create({
      data: { userId: u.id, subject: ticketSubjects[i], description: `Details about: ${ticketSubjects[i]}`, priority: ["low", "medium", "high", "medium", "low"][i], status: i < 2 ? "open" : i < 4 ? "in_progress" : "resolved" },
    });
  }

  // Assets
  const assetData = [
    { name: "MacBook Pro M3", type: "Laptop", serial: "MBP-M3-001", cost: 2499 },
    { name: "Dell UltraSharp Monitor", type: "Monitor", serial: "Dell-US-002", cost: 799 },
    { name: "Logitech MX Master 3S", type: "Mouse", serial: "LM-MM3-003", cost: 99 },
    { name: "Standing Desk Pro", type: "Furniture", serial: "SD-PRO-004", cost: 899 },
    { name: "AirPods Pro", type: "Accessory", serial: "AP-PRO-005", cost: 249 },
  ];
  for (const a of assetData) {
    await prisma.asset.create({
      data: { organizationId: org.id, name: a.name, type: a.type, serial: a.serial, status: Math.random() > 0.5 ? "assigned" : "available", cost: a.cost },
    });
  }

  console.log("Seed complete");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
