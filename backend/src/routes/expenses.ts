import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest } from "../middleware/auth";
import { AppError } from "../utils/errors";

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get("/", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const { status } = req.query;
  const where: any = { user: { organizationId: orgId } };
  if (status && status !== "all") where.status = status;

  const expenses = await prisma.expense.findMany({
    where,
    include: { user: { select: { id: true, name: true, department: true } } },
    orderBy: { createdAt: "desc" },
  });

  const totalPending = expenses.filter(e => e.status === "pending").reduce((s, e) => s + e.amount, 0);
  const totalApproved = expenses.filter(e => e.status === "approved").reduce((s, e) => s + e.amount, 0);
  const totalRejected = expenses.filter(e => e.status === "rejected").reduce((s, e) => s + e.amount, 0);

  res.json({ expenses, totalPending, totalApproved, totalRejected, count: expenses.length });
});

router.post("/", async (req: AuthRequest, res: Response) => {
  const { amount, category, description, date } = req.body;
  const expense = await prisma.expense.create({
    data: { userId: req.userId!, amount: parseFloat(amount), category, description, date: date ? new Date(date) : new Date() },
  });
  res.status(201).json(expense);
});

router.put("/:id/approve", async (req: AuthRequest, res: Response) => {
  const expense = await prisma.expense.update({ where: { id: req.params.id }, data: { status: "approved" } });
  res.json(expense);
});

router.put("/:id/reject", async (req: AuthRequest, res: Response) => {
  const expense = await prisma.expense.update({ where: { id: req.params.id }, data: { status: "rejected" } });
  res.json(expense);
});

router.delete("/:id", async (req: AuthRequest, res: Response) => {
  await prisma.expense.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

router.get("/stats", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const allExpenses = await prisma.expense.findMany({
    where: { user: { organizationId: orgId } },
    include: { user: { select: { name: true } } },
  });

  const byCategory: Record<string, number> = {};
  for (const e of allExpenses) {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  }

  const monthly = await prisma.expense.findMany({
    where: { user: { organizationId: orgId }, status: "approved" },
    orderBy: { date: "desc" },
    take: 30,
  });

  res.json({ total: allExpenses.reduce((s, e) => s + e.amount, 0), byCategory, monthly });
});

export default router;
