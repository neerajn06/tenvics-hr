import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get("/stats", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);

  const [pending, approvedMonth, rejected, onLeaveToday] = await Promise.all([
    prisma.leaveRequest.count({ where: { status: "pending", user: { organizationId: orgId } } }),
    prisma.leaveRequest.count({ where: { status: "approved", createdAt: { gte: monthStart }, user: { organizationId: orgId } } }),
    prisma.leaveRequest.count({ where: { status: "rejected", user: { organizationId: orgId } } }),
    prisma.leaveRequest.count({ where: { status: "approved", startDate: { lte: todayEnd }, endDate: { gte: todayStart }, user: { organizationId: orgId } } }),
  ]);
  res.json({ pending, approvedMonth, rejected, onLeaveToday });
});

router.get("/balances", async (req: AuthRequest, res: Response) => {
  const balances = await prisma.leaveBalance.findMany({ where: { userId: req.userId } });
  const totalRemaining = balances.reduce((s, b) => s + (b.total - b.used), 0);
  res.json({ balances, totalRemaining });
});

router.get("/requests", async (req: AuthRequest, res: Response) => {
  const { status } = req.query;
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const where: any = { user: { organizationId: orgId } };
  if (status && status !== "all") where.status = status as string;

  const requests = await prisma.leaveRequest.findMany({
    where,
    include: { user: { select: { id: true, name: true, department: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(requests);
});

router.post("/requests", async (req: AuthRequest, res: Response) => {
  const { leaveType, startDate, endDate, reason } = req.body;
  const start = new Date(startDate);
  const end = new Date(endDate);
  const duration = Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1;

  const request = await prisma.leaveRequest.create({
    data: { userId: req.userId!, leaveType, startDate: start, endDate: end, duration, reason },
  });
  res.status(201).json(request);
});

router.put("/requests/:id/approve", async (req: AuthRequest, res: Response) => {
  const request = await prisma.leaveRequest.update({
    where: { id: req.params.id }, data: { status: "approved", approvedBy: req.userId },
  });
  const bal = await prisma.leaveBalance.findUnique({
    where: { userId_leaveType: { userId: request.userId, leaveType: request.leaveType } },
  });
  if (bal) {
    await prisma.leaveBalance.update({
      where: { id: bal.id }, data: { used: bal.used + request.duration },
    });
  } else {
    await prisma.leaveBalance.create({
      data: { userId: request.userId, leaveType: request.leaveType, total: 20, used: request.duration },
    });
  }
  res.json(request);
});

router.put("/requests/:id/reject", async (req: AuthRequest, res: Response) => {
  const request = await prisma.leaveRequest.update({
    where: { id: req.params.id }, data: { status: "rejected", approvedBy: req.userId },
  });
  res.json(request);
});

export default router;
