import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get("/", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const { status } = req.query;
  const where: any = { user: { organizationId: orgId } };
  if (status && status !== "all") where.status = status;

  const tickets = await prisma.ticket.findMany({
    where,
    include: { user: { select: { id: true, name: true, department: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(tickets);
});

router.post("/", async (req: AuthRequest, res: Response) => {
  const { subject, description, priority } = req.body;
  const ticket = await prisma.ticket.create({
    data: { userId: req.userId!, subject, description, priority: priority || "medium" },
  });
  res.status(201).json(ticket);
});

router.put("/:id", async (req: AuthRequest, res: Response) => {
  const { status, priority, assignedTo } = req.body;
  const data: any = {};
  if (status) data.status = status;
  if (priority) data.priority = priority;
  if (assignedTo) data.assignedTo = assignedTo;
  const ticket = await prisma.ticket.update({ where: { id: req.params.id }, data });
  res.json(ticket);
});

router.get("/stats", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const open = await prisma.ticket.count({ where: { user: { organizationId: orgId }, status: "open" } });
  const inProgress = await prisma.ticket.count({ where: { user: { organizationId: orgId }, status: "in_progress" } });
  const resolved = await prisma.ticket.count({ where: { user: { organizationId: orgId }, status: "resolved" } });
  const closed = await prisma.ticket.count({ where: { user: { organizationId: orgId }, status: "closed" } });
  res.json({ open, inProgress, resolved, closed, total: open + inProgress + resolved + closed });
});

export default router;
