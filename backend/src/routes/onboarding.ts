import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get("/", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const records = await prisma.onboarding.findMany({
    where: { user: { organizationId: orgId } },
    include: { user: { select: { id: true, name: true, email: true, department: true, position: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(records);
});

router.post("/", async (req: AuthRequest, res: Response) => {
  const { userId, tasks, startDate } = req.body;
  const tasksJson = typeof tasks === "string" ? tasks : JSON.stringify(tasks);
  const record = await prisma.onboarding.create({
    data: { userId, tasks: tasksJson, startDate: new Date(startDate) },
  });
  res.status(201).json(record);
});

router.put("/:id", async (req: AuthRequest, res: Response) => {
  const { tasks, progress, status, completedAt } = req.body;
  const data: any = {};
  if (tasks) data.tasks = typeof tasks === "string" ? tasks : JSON.stringify(tasks);
  if (progress !== undefined) data.progress = parseFloat(progress);
  if (status) data.status = status;
  if (completedAt) data.completedAt = new Date(completedAt);
  if (status === "completed") data.completedAt = new Date();

  const record = await prisma.onboarding.update({ where: { id: req.params.id }, data });
  res.json(record);
});

router.get("/stats", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const all = await prisma.onboarding.count({ where: { user: { organizationId: orgId } } });
  const pending = await prisma.onboarding.count({ where: { user: { organizationId: orgId }, status: "pending" } });
  const inProgress = await prisma.onboarding.count({ where: { user: { organizationId: orgId }, status: "in_progress" } });
  const completed = await prisma.onboarding.count({ where: { user: { organizationId: orgId }, status: "completed" } });
  res.json({ total: all, pending, inProgress, completed });
});

export default router;
