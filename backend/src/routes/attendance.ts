import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

function todayRange() {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const end = new Date(); end.setHours(23, 59, 59, 999);
  return { start, end };
}

router.post("/clock-in", async (req: AuthRequest, res: Response) => {
  const { start, end } = todayRange();
  const existing = await prisma.attendance.findFirst({
    where: { userId: req.userId, date: { gte: start, lte: end } },
  });
  if (existing?.clockIn) return res.status(400).json({ error: "Already clocked in today" });

  const attendance = await prisma.attendance.upsert({
    where: existing ? { id: existing.id } : { userId_date: { userId: req.userId!, date: start } },
    update: { clockIn: new Date() },
    create: { userId: req.userId!, date: start, clockIn: new Date() },
  });
  res.json(attendance);
});

router.post("/clock-out", async (req: AuthRequest, res: Response) => {
  const { start, end } = todayRange();
  const record = await prisma.attendance.findFirst({
    where: { userId: req.userId, date: { gte: start, lte: end } },
  });
  if (!record?.clockIn) return res.status(400).json({ error: "Clock in first" });
  if (record?.clockOut) return res.status(400).json({ error: "Already clocked out today" });

  const clockOut = new Date();
  const hours = parseFloat(((clockOut.getTime() - record.clockIn.getTime()) / 3600000).toFixed(2));
  const status = record.clockIn.getHours() >= 9 ? "late" : hours >= 8 ? "present" : "short";

  const attendance = await prisma.attendance.update({
    where: { id: record.id }, data: { clockOut, hours, status },
  });
  res.json(attendance);
});

router.get("/today", async (req: AuthRequest, res: Response) => {
  const { start, end } = todayRange();
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;

  const users = await prisma.user.findMany({
    where: { organizationId: orgId },
    include: {
      attendance: { where: { date: { gte: start, lte: end } } },
    },
  });

  const records = users.map(u => {
    const a = u.attendance[0];
    return {
      id: u.id, name: u.name, department: u.department,
      clockIn: a?.clockIn?.toISOString() || null,
      clockOut: a?.clockOut?.toISOString() || null,
      status: a?.status || "absent",
      hours: a?.hours || null,
    };
  });

  const present = records.filter(r => r.status === "present" || r.status === "late" || r.status === "short").length;
  const late = records.filter(r => r.status === "late").length;
  const remote = records.filter(r => r.status === "wfh").length;

  res.json({ total: users.length, present, late, remote, absent: users.length - present - late - remote, records });
});

router.get("/weekly", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0);
    const end = new Date(d); end.setHours(23, 59, 59, 999);
    const total = await prisma.user.count({ where: { organizationId: orgId } });
    const present = await prisma.attendance.count({
      where: { date: { gte: d, lte: end }, status: { in: ["present", "late", "short"] } },
    });
    const late = await prisma.attendance.count({ where: { date: { gte: d, lte: end }, status: "late" } });
    const absent = total - present;
    days.push({
      date: d.toLocaleDateString("en-US", { weekday: "short" }),
      present, absent, late,
    });
  }
  res.json(days);
});

// Admin: delete attendance record
router.delete("/admin/:id", async (req: AuthRequest, res: Response) => {
  await prisma.attendance.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// Admin: get attendance history for org
router.get("/admin/history", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const { start, end, userId } = req.query;
  const where: any = { user: { organizationId: orgId } };
  if (start && end) { where.date = { gte: new Date(start as string), lte: new Date(end as string) }; }
  if (userId && userId !== "all") { where.userId = userId as string; }

  const records = await prisma.attendance.findMany({
    where,
    include: { user: { select: { name: true, department: true } } },
    orderBy: [{ date: "desc" }, { clockIn: "desc" }],
  });
  res.json(records);
});

// Admin: set attendance for any employee
router.post("/admin/manual", async (req: AuthRequest, res: Response) => {
  const { userId, date, clockIn, clockOut, status, hours } = req.body;
  const dayStart = new Date(date); dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(date); dayEnd.setHours(23, 59, 59, 999);

  const existing = await prisma.attendance.findFirst({
    where: { userId, date: { gte: dayStart, lte: dayEnd } },
  });

  const data: any = { status: status || "present" };
  if (clockIn) data.clockIn = new Date(clockIn);
  if (clockOut) data.clockOut = new Date(clockOut);
  if (hours !== undefined) data.hours = parseFloat(hours);

  if (existing) {
    const updated = await prisma.attendance.update({ where: { id: existing.id }, data });
    res.json(updated);
  } else {
    data.userId = userId;
    data.date = dayStart;
    const created = await prisma.attendance.create({ data });
    res.status(201).json(created);
  }
});

export default router;
