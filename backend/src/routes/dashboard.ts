import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get("/summary", async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) return res.status(404).json({ error: "User not found" });

  const orgId = user.organizationId;
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);

  const [totalEmployees, presentToday, onLeave, pendingRequests] = await Promise.all([
    prisma.user.count({ where: { organizationId: orgId } }),
    prisma.attendance.count({ where: { date: { gte: todayStart, lte: todayEnd }, status: { in: ["present", "late", "short"] } } }),
    prisma.leaveRequest.count({ where: { status: "approved", startDate: { lte: todayEnd }, endDate: { gte: todayStart }, user: { organizationId: orgId } } }),
    prisma.leaveRequest.count({ where: { status: "pending", user: { organizationId: orgId } } }),
  ]);

  const departments = await prisma.user.groupBy({
    by: ["department"], where: { organizationId: orgId, department: { not: null } },
    _count: { id: true },
  });

  const thisMonthEmployees = await prisma.user.count({
    where: { organizationId: orgId, createdAt: { gte: monthStart } },
  });

  const lastMonthStart = new Date(monthStart); lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);
  const lastMonthPresent = await prisma.attendance.count({
    where: { date: { gte: lastMonthStart, lte: monthStart }, status: { in: ["present", "late", "short"] } },
  });

  const recentActivity = await prisma.activityLog.findMany({
    where: { user: { organizationId: orgId } },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" }, take: 10,
  });

  const schedules = await prisma.schedule.findMany({
    where: { OR: [{ organizationId: orgId }, { user: { organizationId: orgId } }], startTime: { gte: todayStart, lte: todayEnd } },
    include: { user: { select: { name: true } } },
    orderBy: { startTime: "asc" },
  });

  const weeklyData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0);
    const end = new Date(d); end.setHours(23, 59, 59, 999);
    const present = await prisma.attendance.count({
      where: { date: { gte: d, lte: end }, status: { in: ["present", "late", "short"] } },
    });
    const absent = totalEmployees - present;
    weeklyData.push({ date: d.toLocaleDateString("en-US", { weekday: "short" }), present, absent });
  }

  res.json({
    totalEmployees, presentToday, onLeave, pendingRequests,
    thisMonthEmployees, lastMonthPresent,
    departments: departments.map(d => ({ name: d.department, count: d._count.id })),
    weeklyData, recentActivity, schedules,
  });
});

export default router;
