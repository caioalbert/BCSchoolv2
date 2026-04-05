import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import {
  db,
  bookingsTable,
  availabilityTable,
  instructorsTable,
  studentsTable,
  disciplinesTable,
  usersTable,
} from "@workspace/db";
import {
  CreateBookingBody,
  ListBookingsQueryParams,
  GetBookingParams,
  ConfirmBookingStudentParams,
  ConfirmBookingInstructorParams,
  CancelBookingParams,
  ListAllBookingsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function generateMeetLink(): string {
  const chars = "abcdefghijkmnopqrstuvwxyz";
  const part = () => Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `https://meet.google.com/${part()}-${part()}-${part()}`;
}

async function buildBookingDetail(booking: any) {
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, booking.studentId));
  const [instructor] = await db.select().from(instructorsTable).where(eq(instructorsTable.id, booking.instructorId));
  const [discipline] = await db.select().from(disciplinesTable).where(eq(disciplinesTable.id, booking.disciplineId));

  const studentUser = student ? (await db.select().from(usersTable).where(eq(usersTable.id, student.userId)))[0] : null;
  const instructorUser = instructor ? (await db.select().from(usersTable).where(eq(usersTable.id, instructor.userId)))[0] : null;

  return {
    id: booking.id,
    studentId: booking.studentId,
    instructorId: booking.instructorId,
    disciplineId: booking.disciplineId,
    availabilitySlotId: booking.availabilitySlotId,
    hours: booking.hours,
    totalPrice: booking.totalPrice,
    status: booking.status,
    meetLink: booking.meetLink,
    studentConfirmed: booking.studentConfirmed,
    instructorConfirmed: booking.instructorConfirmed,
    scheduledAt: booking.scheduledAt.toISOString(),
    notes: booking.notes,
    paymentStatus: booking.paymentStatus,
    studentName: studentUser?.name ?? "Unknown",
    instructorName: instructorUser?.name ?? "Unknown",
    disciplineName: discipline?.name ?? "Unknown",
    createdAt: booking.createdAt.toISOString(),
  };
}

router.post("/bookings", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (!session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { instructorId, disciplineId, availabilitySlotId, hours, notes } = parsed.data;

  // Get student record
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.userId, session.userId));
  if (!student) {
    res.status(403).json({ error: "Only students can book classes" });
    return;
  }

  // Check slot
  const [slot] = await db.select().from(availabilityTable).where(eq(availabilityTable.id, availabilitySlotId));
  if (!slot || slot.isBooked) {
    res.status(400).json({ error: "Slot is not available" });
    return;
  }

  // Get instructor rate
  const [instructor] = await db.select().from(instructorsTable).where(eq(instructorsTable.id, instructorId));
  if (!instructor || instructor.status !== "approved") {
    res.status(400).json({ error: "Instructor not available" });
    return;
  }

  const totalPrice = instructor.hourlyRate * hours;
  const meetLink = generateMeetLink();

  // Build scheduledAt from slot date and startTime
  const scheduledAt = new Date(`${slot.date}T${slot.startTime}:00`);

  const [booking] = await db.insert(bookingsTable).values({
    studentId: student.id,
    instructorId,
    disciplineId,
    availabilitySlotId,
    hours,
    totalPrice,
    status: "confirmed",
    meetLink,
    studentConfirmed: false,
    instructorConfirmed: false,
    scheduledAt,
    notes: notes ?? null,
    paymentStatus: "paid",
  }).returning();

  // Mark slot as booked
  await db.update(availabilityTable).set({ isBooked: true }).where(eq(availabilityTable.id, availabilitySlotId));

  // Update instructor total classes
  await db.update(instructorsTable).set({ totalClasses: instructor.totalClasses + 1 }).where(eq(instructorsTable.id, instructorId));

  res.status(201).json({
    id: booking.id,
    studentId: booking.studentId,
    instructorId: booking.instructorId,
    disciplineId: booking.disciplineId,
    availabilitySlotId: booking.availabilitySlotId,
    hours: booking.hours,
    totalPrice: booking.totalPrice,
    status: booking.status,
    meetLink: booking.meetLink,
    studentConfirmed: booking.studentConfirmed,
    instructorConfirmed: booking.instructorConfirmed,
    scheduledAt: booking.scheduledAt.toISOString(),
    notes: booking.notes,
    paymentStatus: booking.paymentStatus,
    createdAt: booking.createdAt.toISOString(),
  });
});

router.get("/bookings", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (!session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const params = ListBookingsQueryParams.safeParse(req.query);
  const statusFilter = params.success ? params.data.status : undefined;

  let bookings: any[] = [];

  if (session.role === "student") {
    const [student] = await db.select().from(studentsTable).where(eq(studentsTable.userId, session.userId));
    if (student) {
      bookings = await db.select().from(bookingsTable).where(eq(bookingsTable.studentId, student.id)).orderBy(desc(bookingsTable.scheduledAt));
    }
  } else if (session.role === "instructor") {
    const [instructor] = await db.select().from(instructorsTable).where(eq(instructorsTable.userId, session.userId));
    if (instructor) {
      bookings = await db.select().from(bookingsTable).where(eq(bookingsTable.instructorId, instructor.id)).orderBy(desc(bookingsTable.scheduledAt));
    }
  }

  if (statusFilter) {
    bookings = bookings.filter((b) => b.status === statusFilter);
  }

  const result = bookings.map((b) => ({
    id: b.id,
    studentId: b.studentId,
    instructorId: b.instructorId,
    disciplineId: b.disciplineId,
    availabilitySlotId: b.availabilitySlotId,
    hours: b.hours,
    totalPrice: b.totalPrice,
    status: b.status,
    meetLink: b.meetLink,
    studentConfirmed: b.studentConfirmed,
    instructorConfirmed: b.instructorConfirmed,
    scheduledAt: b.scheduledAt.toISOString(),
    notes: b.notes,
    paymentStatus: b.paymentStatus,
    createdAt: b.createdAt.toISOString(),
  }));

  res.json(result);
});

router.get("/bookings/:id", async (req, res): Promise<void> => {
  const params = GetBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, params.data.id));
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  const detail = await buildBookingDetail(booking);
  res.json(detail);
});

router.post("/bookings/:id/confirm-student", async (req, res): Promise<void> => {
  const session = req.session as any;
  const params = ConfirmBookingStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [booking] = await db.update(bookingsTable)
    .set({ studentConfirmed: true })
    .where(eq(bookingsTable.id, params.data.id))
    .returning();

  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  // If both confirmed, mark completed
  if (booking.studentConfirmed && booking.instructorConfirmed) {
    await db.update(bookingsTable).set({ status: "completed" }).where(eq(bookingsTable.id, booking.id));
    booking.status = "completed";
  }

  res.json({
    id: booking.id,
    studentId: booking.studentId,
    instructorId: booking.instructorId,
    disciplineId: booking.disciplineId,
    availabilitySlotId: booking.availabilitySlotId,
    hours: booking.hours,
    totalPrice: booking.totalPrice,
    status: booking.status,
    meetLink: booking.meetLink,
    studentConfirmed: booking.studentConfirmed,
    instructorConfirmed: booking.instructorConfirmed,
    scheduledAt: booking.scheduledAt.toISOString(),
    notes: booking.notes,
    paymentStatus: booking.paymentStatus,
    createdAt: booking.createdAt.toISOString(),
  });
});

router.post("/bookings/:id/confirm-instructor", async (req, res): Promise<void> => {
  const params = ConfirmBookingInstructorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [booking] = await db.update(bookingsTable)
    .set({ instructorConfirmed: true })
    .where(eq(bookingsTable.id, params.data.id))
    .returning();

  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  if (booking.studentConfirmed && booking.instructorConfirmed) {
    await db.update(bookingsTable).set({ status: "completed" }).where(eq(bookingsTable.id, booking.id));
    booking.status = "completed";
  }

  res.json({
    id: booking.id,
    studentId: booking.studentId,
    instructorId: booking.instructorId,
    disciplineId: booking.disciplineId,
    availabilitySlotId: booking.availabilitySlotId,
    hours: booking.hours,
    totalPrice: booking.totalPrice,
    status: booking.status,
    meetLink: booking.meetLink,
    studentConfirmed: booking.studentConfirmed,
    instructorConfirmed: booking.instructorConfirmed,
    scheduledAt: booking.scheduledAt.toISOString(),
    notes: booking.notes,
    paymentStatus: booking.paymentStatus,
    createdAt: booking.createdAt.toISOString(),
  });
});

router.post("/bookings/:id/cancel", async (req, res): Promise<void> => {
  const params = CancelBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, params.data.id));
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  // Free up the slot
  await db.update(availabilityTable).set({ isBooked: false }).where(eq(availabilityTable.id, booking.availabilitySlotId));

  const [updated] = await db.update(bookingsTable)
    .set({ status: "cancelled", paymentStatus: "refunded" })
    .where(eq(bookingsTable.id, params.data.id))
    .returning();

  res.json({
    id: updated.id,
    studentId: updated.studentId,
    instructorId: updated.instructorId,
    disciplineId: updated.disciplineId,
    availabilitySlotId: updated.availabilitySlotId,
    hours: updated.hours,
    totalPrice: updated.totalPrice,
    status: updated.status,
    meetLink: updated.meetLink,
    studentConfirmed: updated.studentConfirmed,
    instructorConfirmed: updated.instructorConfirmed,
    scheduledAt: updated.scheduledAt.toISOString(),
    notes: updated.notes,
    paymentStatus: updated.paymentStatus,
    createdAt: updated.createdAt.toISOString(),
  });
});

// Admin: list all bookings
router.get("/admin/bookings", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (session.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const params = ListAllBookingsQueryParams.safeParse(req.query);
  let bookings = await db.select().from(bookingsTable).orderBy(desc(bookingsTable.scheduledAt));

  if (params.success && params.data.status) {
    bookings = bookings.filter((b) => b.status === params.data.status);
  }

  const result = await Promise.all(bookings.map(buildBookingDetail));
  res.json(result);
});

export default router;
