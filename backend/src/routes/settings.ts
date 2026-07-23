import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get("/organization", async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId }, include: { organization: true } });
  res.json(user?.organization || {});
});

router.put("/organization", async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  const org = await prisma.organization.update({
    where: { id: user?.organizationId },
    data: req.body,
  });
  res.json(org);
});

router.get("/profile", async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, name: true, email: true, phone: true, position: true, department: true, location: true },
  });
  res.json(user);
});

router.put("/profile", async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.update({
    where: { id: req.userId },
    data: req.body,
    select: { id: true, name: true, email: true, phone: true, position: true, department: true, location: true },
  });
  res.json(user);
});

export default router;
