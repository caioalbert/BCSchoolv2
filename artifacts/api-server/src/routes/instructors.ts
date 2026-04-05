import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import {
  db,
  usersTable,
  instructorsTable,
  instructorDisciplinesTable,
  disciplinesTable,
  availabilityTable,
} from "@workspace/db";
import {
  ListInstructorsQueryParams,
  GetInstructorParams,
  UpdateInstructorParams,
  UpdateInstructorBody,
  ApproveInstructorParams,
  RejectInstructorParams,
  RejectInstructorBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function buildInstructorData(instructor: any, user: any, includeDisciplines = true, includeAvailability = false) {
  let disciplines: any[] = [];
  if (includeDisciplines) {
    const ids = await db.select().from(instructorDisciplinesTable).where(eq(instructorDisciplinesTable.instructorId, instructor.id));
    if (ids.length > 0) {
      disciplines = await Promise.all(
        ids.map(async (id) => {
          const [d] = await db.select().from(disciplinesTable).where(eq(disciplinesTable.id, id.disciplineId));
          if (!d) return null;
          const [{ count }] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(instructorDisciplinesTable)
            .where(eq(instructorDisciplinesTable.disciplineId, d.id));
          return { ...d, instructorCount: count };
        })
      );
      disciplines = disciplines.filter(Boolean);
    }
  }

  const result: any = {
    id: instructor.id,
    userId: instructor.userId,
    name: user.name,
    email: user.email,
    phone: user.phone,
    bio: instructor.bio,
    hourlyRate: instructor.hourlyRate,
    skills: instructor.skills,
    status: instructor.status,
    rating: instructor.rating,
    totalClasses: instructor.totalClasses,
    disciplines,
    createdAt: instructor.createdAt.toISOString(),
  };

  if (includeAvailability) {
    const availability = await db.select().from(availabilityTable).where(eq(availabilityTable.instructorId, instructor.id));
    result.availability = availability.map((a) => ({
      id: a.id,
      instructorId: a.instructorId,
      date: a.date,
      startTime: a.startTime,
      endTime: a.endTime,
      isBooked: a.isBooked,
    }));
  }

  return result;
}

router.get("/instructors", async (req, res): Promise<void> => {
  const params = ListInstructorsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const session = req.session as any;
  let instructors;

  if (params.data.status && session.role === "admin") {
    instructors = await db.select().from(instructorsTable).where(eq(instructorsTable.status, params.data.status));
  } else if (session.role === "admin") {
    instructors = await db.select().from(instructorsTable);
  } else {
    instructors = await db.select().from(instructorsTable).where(eq(instructorsTable.status, "approved"));
  }

  if (params.data.disciplineId) {
    const disciplineLinks = await db
      .select()
      .from(instructorDisciplinesTable)
      .where(eq(instructorDisciplinesTable.disciplineId, params.data.disciplineId));
    const ids = new Set(disciplineLinks.map((l) => l.instructorId));
    instructors = instructors.filter((i) => ids.has(i.id));
  }

  const result = await Promise.all(
    instructors.map(async (instructor) => {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.id, instructor.userId));
      return buildInstructorData(instructor, user);
    })
  );

  res.json(result);
});

router.get("/instructors/:id", async (req, res): Promise<void> => {
  const params = GetInstructorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [instructor] = await db.select().from(instructorsTable).where(eq(instructorsTable.id, params.data.id));
  if (!instructor) {
    res.status(404).json({ error: "Instructor not found" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, instructor.userId));
  const data = await buildInstructorData(instructor, user, true, true);
  res.json(data);
});

router.patch("/instructors/:id", async (req, res): Promise<void> => {
  const session = req.session as any;
  const params = UpdateInstructorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [instructor] = await db.select().from(instructorsTable).where(eq(instructorsTable.id, params.data.id));
  if (!instructor) {
    res.status(404).json({ error: "Instructor not found" });
    return;
  }

  // Only the instructor themselves or an admin can update
  if (session.role !== "admin" && instructor.userId !== session.userId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const parsed = UpdateInstructorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.bio != null) updates.bio = parsed.data.bio;
  if (parsed.data.hourlyRate != null) updates.hourlyRate = parsed.data.hourlyRate;
  if (parsed.data.skills != null) updates.skills = parsed.data.skills;

  const uUpdates: Record<string, unknown> = {};
  if (parsed.data.phone != null) uUpdates.phone = parsed.data.phone;
  if (Object.keys(uUpdates).length > 0) {
    await db.update(usersTable).set(uUpdates).where(eq(usersTable.id, instructor.userId));
  }

  if (Object.keys(updates).length > 0) {
    await db.update(instructorsTable).set(updates).where(eq(instructorsTable.id, instructor.id));
  }

  if (parsed.data.disciplineIds != null) {
    await db.delete(instructorDisciplinesTable).where(eq(instructorDisciplinesTable.instructorId, instructor.id));
    if (parsed.data.disciplineIds.length > 0) {
      await db.insert(instructorDisciplinesTable).values(
        parsed.data.disciplineIds.map((dId) => ({ instructorId: instructor.id, disciplineId: dId }))
      );
    }
  }

  const [updatedInstructor] = await db.select().from(instructorsTable).where(eq(instructorsTable.id, instructor.id));
  const [user2] = await db.select().from(usersTable).where(eq(usersTable.id, updatedInstructor.userId));
  const data = await buildInstructorData(updatedInstructor, user2);
  res.json(data);
});

router.post("/instructors/:id/approve", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (session.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const params = ApproveInstructorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [instructor] = await db
    .update(instructorsTable)
    .set({ status: "approved", rejectionReason: null })
    .where(eq(instructorsTable.id, params.data.id))
    .returning();

  if (!instructor) {
    res.status(404).json({ error: "Instructor not found" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, instructor.userId));
  const data = await buildInstructorData(instructor, user);
  res.json(data);
});

router.post("/instructors/:id/reject", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (session.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const params = RejectInstructorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = RejectInstructorBody.safeParse(req.body);

  const [instructor] = await db
    .update(instructorsTable)
    .set({ status: "rejected", rejectionReason: body.success ? (body.data.reason ?? null) : null })
    .where(eq(instructorsTable.id, params.data.id))
    .returning();

  if (!instructor) {
    res.status(404).json({ error: "Instructor not found" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, instructor.userId));
  const data = await buildInstructorData(instructor, user);
  res.json(data);
});

export default router;
