import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, disciplinesTable, instructorDisciplinesTable } from "@workspace/db";
import {
  CreateDisciplineBody,
  UpdateDisciplineBody,
  GetDisciplineParams,
  UpdateDisciplineParams,
  DeleteDisciplineParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getDisciplineWithCount(id: number) {
  const [disc] = await db.select().from(disciplinesTable).where(eq(disciplinesTable.id, id));
  if (!disc) return null;
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(instructorDisciplinesTable)
    .where(eq(instructorDisciplinesTable.disciplineId, id));
  return { ...disc, instructorCount: count };
}

router.get("/disciplines", async (_req, res): Promise<void> => {
  const disciplines = await db.select().from(disciplinesTable).orderBy(disciplinesTable.name);
  const withCounts = await Promise.all(
    disciplines.map(async (d) => {
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(instructorDisciplinesTable)
        .where(eq(instructorDisciplinesTable.disciplineId, d.id));
      return { ...d, instructorCount: count };
    })
  );
  res.json(withCounts);
});

router.post("/disciplines", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (session.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const parsed = CreateDisciplineBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [discipline] = await db.insert(disciplinesTable).values(parsed.data).returning();
  res.status(201).json({ ...discipline, instructorCount: 0 });
});

router.get("/disciplines/:id", async (req, res): Promise<void> => {
  const params = GetDisciplineParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const d = await getDisciplineWithCount(params.data.id);
  if (!d) {
    res.status(404).json({ error: "Discipline not found" });
    return;
  }

  res.json(d);
});

router.patch("/disciplines/:id", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (session.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const params = UpdateDisciplineParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateDisciplineBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.name != null) updates.name = parsed.data.name;
  if (parsed.data.description != null) updates.description = parsed.data.description;
  if (parsed.data.category != null) updates.category = parsed.data.category;
  if (parsed.data.icon !== undefined) updates.icon = parsed.data.icon;

  const [discipline] = await db.update(disciplinesTable).set(updates).where(eq(disciplinesTable.id, params.data.id)).returning();
  if (!discipline) {
    res.status(404).json({ error: "Discipline not found" });
    return;
  }

  const d = await getDisciplineWithCount(discipline.id);
  res.json(d);
});

router.delete("/disciplines/:id", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (session.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const params = DeleteDisciplineParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(instructorDisciplinesTable).where(eq(instructorDisciplinesTable.disciplineId, params.data.id));
  const [discipline] = await db.delete(disciplinesTable).where(eq(disciplinesTable.id, params.data.id)).returning();
  if (!discipline) {
    res.status(404).json({ error: "Discipline not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
