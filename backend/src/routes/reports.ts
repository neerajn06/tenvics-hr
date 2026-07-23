import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get("/headcount", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const total = await prisma.user.count({ where: { organizationId: orgId } });
  const byDept = await prisma.user.groupBy({
    by: ["department"], where: { organizationId: orgId, department: { not: null } },
    _count: { id: true },
  });
  const byStatus = await prisma.user.groupBy({
    by: ["status"], where: { organizationId: orgId },
    _count: { id: true },
  });

  res.json({ total, byDept, byStatus });
});

router.get("/attendance-summary", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const { start, end } = req.query;
  const startDate = start ? new Date(start as string) : new Date(new Date().setDate(1));
  const endDate = end ? new Date(end as string) : new Date();

  const records = await prisma.attendance.findMany({
    where: { date: { gte: startDate, lte: endDate }, user: { organizationId: orgId } },
    include: { user: { select: { name: true, department: true } } },
    orderBy: { date: "desc" },
  });

  const present = records.filter(r => r.status === "present" || r.status === "short").length;
  const late = records.filter(r => r.status === "late").length;
  const absent = records.filter(r => r.status === "absent").length;
  const wfh = records.filter(r => r.status === "wfh").length;

  res.json({ total: records.length, present, late, absent, wfh, records });
});

router.get("/leave-summary", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const requests = await prisma.leaveRequest.findMany({
    where: { user: { organizationId: orgId } },
    include: { user: { select: { name: true, department: true } } },
    orderBy: { createdAt: "desc" },
  });

  const byType: Record<string, number> = {};
  const byDept: Record<string, number> = {};
  for (const r of requests) {
    byType[r.leaveType] = (byType[r.leaveType] || 0) + r.duration;
    if (r.user.department) byDept[r.user.department] = (byDept[r.user.department] || 0) + r.duration;
  }

  res.json({ total: requests.length, byType, byDept, pending: requests.filter(r => r.status === "pending").length });
});

export default router;
