import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest } from "../middleware/auth";
import { AppError } from "../utils/errors";

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

// OKRs
router.get("/okrs", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const users = await prisma.user.findMany({ where: { organizationId: orgId }, select: { id: true } });
  const okrs = await prisma.okr.findMany({
    where: { userId: { in: users.map(u => u.id) } },
    include: { user: { select: { id: true, name: true, department: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(okrs);
});

router.post("/okrs", async (req: AuthRequest, res: Response) => {
  const { title, description, keyResults, quarter, year } = req.body;
  const okr = await prisma.okr.create({
    data: { userId: req.userId!, title, description, keyResults, quarter, year: parseInt(year) },
  });
  res.status(201).json(okr);
});

router.put("/okrs/:id", async (req: AuthRequest, res: Response) => {
  const { progress, status } = req.body;
  const okr = await prisma.okr.update({ where: { id: req.params.id }, data: { progress: progress !== undefined ? parseFloat(progress) : undefined, status } });
  res.json(okr);
});

// Reviews
router.get("/reviews", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const users = await prisma.user.findMany({ where: { organizationId: orgId }, select: { id: true } });
  const reviews = await prisma.review.findMany({
    where: { OR: [{ reviewerId: { in: users.map(u => u.id) } }, { revieweeId: { in: users.map(u => u.id) } }] },
    include: {
      reviewer: { select: { id: true, name: true } },
      reviewee: { select: { id: true, name: true, department: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json(reviews);
});

router.post("/reviews", async (req: AuthRequest, res: Response) => {
  const { revieweeId, period, rating, feedback, strengths, improvements } = req.body;
  const review = await prisma.review.create({
    data: { reviewerId: req.userId!, revieweeId, period, rating: rating ? parseInt(rating) : null, feedback, strengths, improvements },
  });
  res.status(201).json(review);
});

// Feedback
router.get("/feedback", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const users = await prisma.user.findMany({ where: { organizationId: orgId }, select: { id: true } });
  const feedback = await prisma.feedback.findMany({
    where: { OR: [{ fromId: { in: users.map(u => u.id) } }, { toId: { in: users.map(u => u.id) } }] },
    include: { from: { select: { id: true, name: true } }, to: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(feedback);
});

router.post("/feedback", async (req: AuthRequest, res: Response) => {
  const { toId, message, category } = req.body;
  const fb = await prisma.feedback.create({
    data: { fromId: req.userId!, toId, message, category: category || "general" },
  });
  res.status(201).json(fb);
});

export default router;
