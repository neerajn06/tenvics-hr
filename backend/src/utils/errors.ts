export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string
  ) {
    super(message);
  }
}

export function errorHandler(err: Error, _req: any, res: any, _next: any) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }
  if (err.name === "ZodError") {
    return res.status(400).json({ error: "Validation failed", details: (err as any).errors });
  }
  console.error(err);
  return res.status(500).json({ error: "Internal server error" });
}
