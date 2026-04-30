import { Router, type IRouter, type Request, type Response } from "express";
import { Readable } from "stream";
import { and, desc, eq, sql } from "drizzle-orm";
import {
  CreateReportBody,
  type Report as ReportSchema,
} from "@workspace/api-zod";
import { db, reportsTable, usersTable } from "@workspace/db";
import { ObjectStorageService } from "../lib/objectStorage";
import { detectPothole, inferMediaType } from "../lib/aiDetection";

const router: IRouter = Router();
const objectStorageService = new ObjectStorageService();

function serializeReport(
  row: typeof reportsTable.$inferSelect & {
    reporterFirstName?: string | null;
    reporterLastName?: string | null;
    reporterEmail?: string | null;
  },
): ReportSchema {
  const reporter =
    [row.reporterFirstName, row.reporterLastName].filter(Boolean).join(" ") ||
    row.reporterEmail ||
    null;
  return {
    id: row.id,
    userId: row.userId,
    imageUrl: row.imageUrl,
    latitude: row.latitude,
    longitude: row.longitude,
    description: row.description ?? null,
    status: row.status as ReportSchema["status"],
    aiDetected: row.aiDetected === 1,
    aiConfidence: row.aiConfidence,
    aiNotes: row.aiNotes ?? null,
    reporterName: reporter,
    createdAt: row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt),
  };
}

async function fetchImageAsBase64(
  objectPath: string,
): Promise<{ base64: string; mediaType: ReturnType<typeof inferMediaType> }> {
  const file = await objectStorageService.getObjectEntityFile(objectPath);
  const response = await objectStorageService.downloadObject(file);
  if (!response.body) {
    throw new Error("Image download returned empty body");
  }
  const chunks: Buffer[] = [];
  const nodeStream = Readable.fromWeb(
    response.body as ReadableStream<Uint8Array>,
  );
  for await (const chunk of nodeStream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const buffer = Buffer.concat(chunks);
  return {
    base64: buffer.toString("base64"),
    mediaType: inferMediaType(response.headers.get("content-type") ?? undefined),
  };
}

router.post("/reports", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = CreateReportBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid report payload" });
    return;
  }

  const { imageUrl, latitude, longitude, description } = parsed.data;
  const objectPath = objectStorageService.normalizeObjectEntityPath(imageUrl);

  let aiDetected = false;
  let aiConfidence = 0;
  let aiNotes: string | null = null;
  try {
    const image = await fetchImageAsBase64(objectPath);
    const result = await detectPothole(image);
    aiDetected = result.detected;
    aiConfidence = result.confidence;
    aiNotes = result.notes;
  } catch (err) {
    req.log.warn({ err }, "AI detection failed; falling back to Uploaded");
  }

  const status = aiDetected ? "Verified" : "Uploaded";

  const [row] = await db
    .insert(reportsTable)
    .values({
      userId: req.user.id,
      imageUrl: objectPath,
      latitude,
      longitude,
      description: description ?? null,
      status,
      aiDetected: aiDetected ? 1 : 0,
      aiConfidence,
      aiNotes,
    })
    .returning();

  res.json(serializeReport(row));
});

router.get("/reports/my", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const rows = await db
    .select()
    .from(reportsTable)
    .where(eq(reportsTable.userId, req.user.id))
    .orderBy(desc(reportsTable.createdAt));

  res.json(rows.map((r) => serializeReport(r)));
});

router.get("/reports/feed", async (req: Request, res: Response) => {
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
    .where(
      and(
        eq(reportsTable.aiDetected, 1),
      ),
    )
    .orderBy(desc(reportsTable.createdAt))
    .limit(50);

  res.json(rows.map((r) => serializeReport(r)));
});

router.get("/reports/stats", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const rows = await db
    .select({ status: reportsTable.status, count: sql<number>`count(*)::int` })
    .from(reportsTable)
    .where(eq(reportsTable.userId, req.user.id))
    .groupBy(reportsTable.status);

  const total = rows.reduce((sum, r) => sum + Number(r.count), 0);
  res.json({
    total,
    byStatus: rows.map((r) => ({
      status: r.status as ReportSchema["status"],
      count: Number(r.count),
    })),
  });
});

export default router;
