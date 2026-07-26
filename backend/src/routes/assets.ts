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
  const where: any = { organizationId: orgId };
  if (status && status !== "all") where.status = status;

  const assets = await prisma.asset.findMany({ where, orderBy: { name: "asc" } });
  const totalCost = assets.reduce((s, a) => s + (a.cost || 0), 0);
  const available = assets.filter(a => a.status === "available").length;
  const assigned = assets.filter(a => a.status === "assigned").length;
  const maintenance = assets.filter(a => a.status === "maintenance").length;

  res.json({ assets, totalCost, available, assigned, maintenance, count: assets.length });
});

router.post("/", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const { name, type, serial, status, assignedTo, cost, purchaseDate, notes } = req.body;
  const asset = await prisma.asset.create({
    data: { organizationId: orgId!, name, type, serial, status, assignedTo, cost: cost ? parseFloat(cost) : null, purchaseDate: purchaseDate ? new Date(purchaseDate) : null, notes },
  });
  res.status(201).json(asset);
});

router.put("/:id", async (req: AuthRequest, res: Response) => {
  const { name, type, serial, status, assignedTo, cost, purchaseDate, notes } = req.body;
  const data: any = { name, type, serial, status, assignedTo, cost: cost !== undefined ? parseFloat(cost) : undefined, notes };
  if (purchaseDate) data.purchaseDate = new Date(purchaseDate);
  const asset = await prisma.asset.update({ where: { id: req.params.id }, data });
  res.json(asset);
});

router.delete("/:id", async (req: AuthRequest, res: Response) => {
  await prisma.asset.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

router.get("/stats", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const assets = await prisma.asset.findMany({ where: { organizationId: orgId } });
  const byType: Record<string, number> = {};
  for (const a of assets) { byType[a.type] = (byType[a.type] || 0) + 1; }
  res.json({ total: assets.length, byType, totalCost: assets.reduce((s, a) => s + (a.cost || 0), 0) });
});

export default router;
