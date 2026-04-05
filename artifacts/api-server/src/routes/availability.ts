import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, instructorsTable, availabilityTable } from "@workspace/db";
import {
  GetInstructorAvailabilityParams,
  GetInstructorAvailabilityQueryParams,
  CreateAvailabilitySlotParams,
  CreateAvailabilitySlotBody,
  DeleteAvailabilitySlotParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/instructors/:id/availability", async (req, res): Promise<void> => {
  const params = GetInstructorAvailabilityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const query = GetInstructorAvailabilityQueryParams.safeParse(req.query);

  let slots = await db.select().from(availabilityTable).where(eq(availabilityTable.instructorId, params.data.id));

  if (query.success && query.data.month) {
    slots = slots.filter((s) => s.date.startsWith(query.data.month!));
  }

  res.json(slots.map((s) => ({
    id: s.id,
    instructorId: s.instructorId,
    date: s.date,
    startTime: s.startTime,
    endTime: s.endTime,
    isBooked: s.isBooked,
  })));
});

router.post("/instructors/:id/availability", async (req, res): Promise<void> => {
  const session = req.session as any;
  const params = CreateAvailabilitySlotParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  // Check that the logged-in instructor owns this profile
  const [instructor] = await db.select().from(instructorsTable).where(eq(instructorsTable.id, params.data.id));
  if (!instructor) {
    res.status(404).json({ error: "Instructor not found" });
    return;
  }

  if (session.role !== "admin" && instructor.userId !== session.userId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const body = CreateAvailabilitySlotBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [slot] = await db.insert(availabilityTable).values({
    instructorId: params.data.id,
    date: body.data.date,
    startTime: body.data.startTime,
    endTime: body.data.endTime,
    isBooked: false,
  }).returning();

  res.status(201).json({
    id: slot.id,
    instructorId: slot.instructorId,
    date: slot.date,
    startTime: slot.startTime,
    endTime: slot.endTime,
    isBooked: slot.isBooked,
  });
});

router.delete("/availability/:slotId", async (req, res): Promise<void> => {
  const session = req.session as any;
  const params = DeleteAvailabilitySlotParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [slot] = await db.select().from(availabilityTable).where(eq(availabilityTable.id, params.data.slotId));
  if (!slot) {
    res.status(404).json({ error: "Slot not found" });
    return;
  }

  if (slot.isBooked) {
    res.status(400).json({ error: "Cannot remove a booked slot" });
    return;
  }

  const [instructor] = await db.select().from(instructorsTable).where(eq(instructorsTable.id, slot.instructorId));
  if (session.role !== "admin" && instructor?.userId !== session.userId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  await db.delete(availabilityTable).where(eq(availabilityTable.id, params.data.slotId));
  res.sendStatus(204);
});

export default router;
