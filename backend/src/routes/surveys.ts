import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest } from "../middleware/auth";
import { AppError } from "../utils/errors";

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get("/", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const surveys = await prisma.survey.findMany({
    where: { organizationId: orgId },
    orderBy: { createdAt: "desc" },
  });

  const enriched = await Promise.all(surveys.map(async (s) => {
    const responseCount = await prisma.surveyResponse.count({ where: { surveyId: s.id } });
    return { ...s, responseCount };
  }));

  res.json(enriched);
});

router.post("/", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const { title, description, questions } = req.body;
  const survey = await prisma.survey.create({
    data: { organizationId: orgId!, title, description, questions: JSON.stringify(questions) },
  });
  res.status(201).json(survey);
});

router.get("/:id", async (req: AuthRequest, res: Response) => {
  const survey = await prisma.survey.findUnique({ where: { id: req.params.id }, include: { responses: { include: { user: { select: { name: true } } } } } });
  if (!survey) throw new AppError(404, "Survey not found");
  res.json(survey);
});

router.post("/:id/respond", async (req: AuthRequest, res: Response) => {
  const { answers } = req.body;
  const existing = await prisma.surveyResponse.findUnique({
    where: { surveyId_userId: { surveyId: req.params.id, userId: req.userId! } },
  });
  if (existing) throw new AppError(409, "Already responded");

  const response = await prisma.surveyResponse.create({
    data: { surveyId: req.params.id, userId: req.userId!, answers: JSON.stringify(answers) },
  });
  res.status(201).json(response);
});

router.put("/:id", async (req: AuthRequest, res: Response) => {
  const { status, title, description, questions } = req.body;
  const data: any = {};
  if (status) data.status = status;
  if (title) data.title = title;
  if (description) data.description = description;
  if (questions) data.questions = JSON.stringify(questions);
  const survey = await prisma.survey.update({ where: { id: req.params.id }, data });
  res.json(survey);
});

router.delete("/:id", async (req: AuthRequest, res: Response) => {
  await prisma.surveyResponse.deleteMany({ where: { surveyId: req.params.id } });
  await prisma.survey.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;
