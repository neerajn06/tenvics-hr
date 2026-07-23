import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { authenticate, AuthRequest } from "../middleware/auth";
import { AppError } from "../utils/errors";

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get("/", async (req: AuthRequest, res: Response) => {
  const { department, status, search } = req.query;
  const where: any = { organizationId: (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId };
  if (department && department !== "all") where.department = department as string;
  if (status && status !== "all") where.status = status as string;
  if (search) where.name = { contains: search as string };

  const users = await prisma.user.findMany({
    where,
    select: {
      id: true, name: true, email: true, role: true, department: true,
      position: true, phone: true, location: true, avatar: true,
      status: true, employeeId: true, joinDate: true, createdAt: true,
    },
    orderBy: { name: "asc" },
  });
  res.json(users);
});

router.get("/export", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const users = await prisma.user.findMany({
    where: { organizationId: orgId },
    orderBy: { name: "asc" },
  });

  const header = "Name,Email,Department,Position,Location,Status,Employee ID\n";
  const rows = users.map(u =>
    `"${u.name}","${u.email}","${u.department || ""}","${u.position || ""}","${u.location || ""}","${u.status}","${u.employeeId || ""}"`
  ).join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=employees.csv");
  res.send(header + rows);
});

router.get("/:id", async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: {
      id: true, name: true, email: true, role: true, department: true,
      position: true, phone: true, location: true, avatar: true,
      status: true, employeeId: true, joinDate: true, createdAt: true,
    },
  });
  if (!user) throw new AppError(404, "Employee not found");
  res.json(user);
});

router.post("/", async (req: AuthRequest, res: Response) => {
  const orgId = (await prisma.user.findUnique({ where: { id: req.userId } }))?.organizationId;
  const { name, email, password, department, position, phone, location, status, employeeId, joinDate } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError(409, "Email already in use");

  const hashed = await bcrypt.hash(password || "employee123", 12);
  const user = await prisma.user.create({
    data: {
      name, email, password: hashed,
      department, position, phone, location,
      status: status || "active",
      employeeId, joinDate: joinDate ? new Date(joinDate) : null,
      organizationId: orgId!,
    },
    select: {
      id: true, name: true, email: true, role: true, department: true,
      position: true, phone: true, location: true, status: true,
      employeeId: true, joinDate: true, createdAt: true,
    },
  });
  res.status(201).json(user);
});

router.put("/:id", async (req: AuthRequest, res: Response) => {
  const { name, email, department, position, phone, location, status, employeeId, joinDate } = req.body;

  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: {
      name, email, department, position, phone, location,
      status, employeeId, joinDate: joinDate ? new Date(joinDate) : undefined,
    },
    select: {
      id: true, name: true, email: true, role: true, department: true,
      position: true, phone: true, location: true, status: true,
      employeeId: true, joinDate: true, createdAt: true,
    },
  });
  res.json(user);
});

router.delete("/:id", async (req: AuthRequest, res: Response) => {
  await prisma.user.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;
