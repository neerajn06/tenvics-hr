import express from "express";
import path from "path";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler } from "./utils/errors";
import authRoutes from "./routes/auth";
import employeeRoutes from "./routes/employees";
import attendanceRoutes from "./routes/attendance";
import leaveRoutes from "./routes/leave";
import dashboardRoutes from "./routes/dashboard";
import payrollRoutes from "./routes/payroll";
import reportRoutes from "./routes/reports";
import settingsRoutes from "./routes/settings";
import expenseRoutes from "./routes/expenses";
import performanceRoutes from "./routes/performance";
import hiringRoutes from "./routes/hiring";
import onboardingRoutes from "./routes/onboarding";
import surveyRoutes from "./routes/surveys";
import ticketRoutes from "./routes/tickets";
import assetRoutes from "./routes/assets";

const app = express();

app.use(helmet());
app.use(cors({ origin: "*" }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leave", leaveRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/payroll", payrollRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/performance", performanceRoutes);
app.use("/api/hiring", hiringRoutes);
app.use("/api/onboarding", onboardingRoutes);
app.use("/api/surveys", surveyRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/assets", assetRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use(errorHandler);

// Serve frontend in production
if (env.nodeEnv === "production") {
  app.use(express.static(path.join(__dirname, "../../frontend/dist")));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(__dirname, "../../frontend/dist/index.html"));
  });
}

app.listen(env.port, () => {
  console.log(`Backend running on http://localhost:${env.port}`);
});
