import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get("/summary", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const records = await prisma.payrollRecord.findMany({
    where: { user: { organizationId: orgId } },
    include: { user: { select: { name: true, department: true, position: true } } },
    orderBy: { createdAt: "desc" },
  });

  const totalGross = records.reduce((s, r) => s + r.grossPay, 0);
  const totalNet = records.reduce((s, r) => s + r.netPay, 0);
  const totalDeductions = records.reduce((s, r) => s + (r.deductions || 0), 0);

  res.json({ records, totalGross, totalNet, totalDeductions, count: records.length });
});

router.post("/records", async (req: AuthRequest, res: Response) => {
  const { userId, period, grossPay, netPay, deductions } = req.body;
  const record = await prisma.payrollRecord.create({
    data: { userId, period, grossPay, netPay, deductions: deductions || 0 },
  });
  res.status(201).json(record);
});

router.put("/records/:id", async (req: AuthRequest, res: Response) => {
  const { period, grossPay, netPay, deductions } = req.body;
  const record = await prisma.payrollRecord.update({
    where: { id: req.params.id },
    data: { period, grossPay, netPay, deductions },
  });
  res.json(record);
});

router.delete("/records/:id", async (req: AuthRequest, res: Response) => {
  await prisma.payrollRecord.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;
