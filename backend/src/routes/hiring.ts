import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest } from "../middleware/auth";
import { AppError } from "../utils/errors";

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

// Job Posts
router.get("/jobs", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const { status } = req.query;
  const where: any = { organizationId: orgId };
  if (status && status !== "all") where.status = status;

  const jobs = await prisma.jobPost.findMany({
    where,
    include: { _count: { select: { candidates: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(jobs);
});

router.post("/jobs", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const { title, department, location, type, description, requirements, salary } = req.body;
  const job = await prisma.jobPost.create({
    data: { organizationId: orgId!, title, department, location, type, description, requirements, salary },
  });
  res.status(201).json(job);
});

router.put("/jobs/:id", async (req: AuthRequest, res: Response) => {
  const { status, title, department, location, type, description, requirements, salary } = req.body;
  const job = await prisma.jobPost.update({ where: { id: req.params.id }, data: { status, title, department, location, type, description, requirements, salary } });
  res.json(job);
});

router.get("/jobs/:id", async (req: AuthRequest, res: Response) => {
  const job = await prisma.jobPost.findUnique({
    where: { id: req.params.id },
    include: { candidates: { include: { interviews: true }, orderBy: { createdAt: "desc" } } },
  });
  if (!job) throw new AppError(404, "Job not found");
  res.json(job);
});

// Candidates
router.post("/candidates", async (req: AuthRequest, res: Response) => {
  const { jobPostId, name, email, phone, stage, score, feedback, source } = req.body;
  const candidate = await prisma.candidate.create({
    data: { jobPostId, name, email, phone, stage, score: score ? parseInt(score) : null, feedback, source },
  });
  res.status(201).json(candidate);
});

router.put("/candidates/:id", async (req: AuthRequest, res: Response) => {
  const { stage, score, feedback } = req.body;
  const candidate = await prisma.candidate.update({
    where: { id: req.params.id },
    data: { stage, score: score !== undefined ? parseInt(score) : undefined, feedback },
  });
  res.json(candidate);
});

// Interviews
router.post("/interviews", async (req: AuthRequest, res: Response) => {
  const { candidateId, interviewer, type, date, duration } = req.body;
  const interview = await prisma.interview.create({
    data: { candidateId, interviewer, type, date: new Date(date), duration: parseInt(duration) },
  });
  res.status(201).json(interview);
});

router.put("/interviews/:id", async (req: AuthRequest, res: Response) => {
  const { feedback, rating, status } = req.body;
  const interview = await prisma.interview.update({
    where: { id: req.params.id },
    data: { feedback, rating: rating ? parseInt(rating) : undefined, status },
  });
  res.json(interview);
});

export default router;
