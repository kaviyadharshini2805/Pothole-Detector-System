import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { desc, eq, gte, sql } from "drizzle-orm";
import {
  UpdateReportStatusBody,
  type Report as ReportSchema,
} from "@workspace/api-zod";
import { db, reportsTable, usersTable } from "@workspace/db";

const router: IRouter = Router();

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.role !== "admin") {
    res.status(403).json({ error: "Forbidden — admin role required" });
    return;
  }
  next();
}

function serializeReport(row: {
  id: number;
  userId: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  description: string | null;
  status: string;
  aiDetected: number;
  aiConfidence: number;
  aiNotes: string | null;
  createdAt: Date | string;
  reporterFirstName?: string | null;
  reporterLastName?: string | null;
  reporterEmail?: string | null;
}): ReportSchema {
  const reporter =
    [row.reporterFirstName, row.reporterLastName].filter(Boolean).join(" ") ||
    row.reporterEmail ||
    null;
  const created = row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt);
  return {
    id: row.id,
    userId: row.userId,
    imageUrl: row.imageUrl,
    latitude: row.latitude,
    longitude: row.longitude,
    description: row.description,
    status: row.status as ReportSchema["status"],
    aiDetected: row.aiDetected === 1,
    aiConfidence: row.aiConfidence,
    aiNotes: row.aiNotes,
    reporterName: reporter,
    createdAt: created,
  };
}

router.get("/admin/reports", requireAdmin, async (_req: Request, res: Response) => {
  const rows = await db
    .select({
      id: reportsTable.id,
      userId: reportsTable.userId,
      imageUrl: reportsTable.imageUrl,
      latitude: reportsTable.latitude,
      longitude: reportsTable.longitude,
      description: reportsTable.description,
      status: reportsTable.status,
      aiDetected: reportsTable.aiDetected,
      aiConfidence: reportsTable.aiConfidence,
      aiNotes: reportsTable.aiNotes,
      createdAt: reportsTable.createdAt,
      reporterFirstName: usersTable.firstName,
      reporterLastName: usersTable.lastName,
      reporterEmail: usersTable.email,
    })
    .from(reportsTable)
    .leftJoin(usersTable, eq(reportsTable.userId, usersTable.id))
    .orderBy(desc(reportsTable.createdAt));

  res.json(rows.map(serializeReport));
});

router.get("/admin/users", requireAdmin, async (_req: Request, res: Response) => {
  const rows = await db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      profileImageUrl: usersTable.profileImageUrl,
      role: usersTable.role,
      createdAt: usersTable.createdAt,
      updatedAt: usersTable.updatedAt,
    })
    .from(usersTable)
    .orderBy(desc(usersTable.createdAt));

  const counts = await db
    .select({
      userId: reportsTable.userId,
      count: sql<number>`count(*)::int`,
    })
    .from(reportsTable)
    .groupBy(reportsTable.userId);

  const reportCounts = new Map(counts.map((row) => [row.userId, Number(row.count)]));

  res.json(
    rows.map((row) => ({
      ...row,
      reportCount: reportCounts.get(row.id) ?? 0,
    })),
  );
});

router.get("/admin/stats", requireAdmin, async (_req: Request, res: Response) => {
  const statusRows = await db
    .select({
      status: reportsTable.status,
      count: sql<number>`count(*)::int`,
    })
    .from(reportsTable)
    .groupBy(reportsTable.status);

  const [{ count: totalUsers }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(usersTable);

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [{ count: last7Days }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(reportsTable)
    .where(gte(reportsTable.createdAt, sevenDaysAgo));

  const total = statusRows.reduce((sum, r) => sum + Number(r.count), 0);

  res.json({
    total,
    totalUsers: Number(totalUsers),
    byStatus: statusRows.map((r) => ({
      status: r.status as ReportSchema["status"],
      count: Number(r.count),
    })),
    last7Days: Number(last7Days),
  });
});

router.put(
  "/admin/reports/:id/status",
  requireAdmin,
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: "Invalid report id" });
      return;
    }

    const parsed = UpdateReportStatusBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid status payload" });
      return;
    }

    const [row] = await db
      .update(reportsTable)
      .set({ status: parsed.data.status })
      .where(eq(reportsTable.id, id))
      .returning();

    if (!row) {
      res.status(404).json({ error: "Report not found" });
      return;
    }

    const [reporter] = await db
      .select({
        firstName: usersTable.firstName,
        lastName: usersTable.lastName,
        email: usersTable.email,
      })
      .from(usersTable)
      .where(eq(usersTable.id, row.userId));

    res.json(
      serializeReport({
        ...row,
        reporterFirstName: reporter?.firstName ?? null,
        reporterLastName: reporter?.lastName ?? null,
        reporterEmail: reporter?.email ?? null,
      }),
    );
  },
);

export default router;
