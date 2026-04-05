import { Router, type IRouter } from "express";
import { eq, sql, desc } from "drizzle-orm";
import {
  db,
  usersTable,
  instructorsTable,
  studentsTable,
  bookingsTable,
  messagesTable,
  disciplinesTable,
} from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (session.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const [{ totalStudents }] = await db.select({ totalStudents: sql<number>`count(*)::int` }).from(studentsTable);
  const [{ totalInstructors }] = await db.select({ totalInstructors: sql<number>`count(*)::int` }).from(instructorsTable);
  const [{ pendingInstructors }] = await db.select({ pendingInstructors: sql<number>`count(*)::int` }).from(instructorsTable).where(eq(instructorsTable.status, "pending"));
  const [{ totalBookings }] = await db.select({ totalBookings: sql<number>`count(*)::int` }).from(bookingsTable);
  const [{ completedBookings }] = await db.select({ completedBookings: sql<number>`count(*)::int` }).from(bookingsTable).where(eq(bookingsTable.status, "completed"));
  const [{ pendingBookings }] = await db.select({ pendingBookings: sql<number>`count(*)::int` }).from(bookingsTable).where(eq(bookingsTable.status, "confirmed"));

  const allPaidBookings = await db.select().from(bookingsTable).where(eq(bookingsTable.paymentStatus, "paid"));
  const totalRevenue = allPaidBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  const [{ unreadMessages }] = await db.select({ unreadMessages: sql<number>`count(*)::int` }).from(messagesTable).where(sql`reply_content IS NULL`);

  res.json({
    totalStudents,
    totalInstructors,
    pendingInstructors,
    totalBookings,
    completedBookings,
    pendingBookings,
    totalRevenue,
    unreadMessages,
  });
});

router.get("/dashboard/recent-bookings", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (session.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const bookings = await db.select().from(bookingsTable).orderBy(desc(bookingsTable.createdAt)).limit(10);

  const result = await Promise.all(bookings.map(async (b) => {
    const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, b.studentId));
    const [instructor] = await db.select().from(instructorsTable).where(eq(instructorsTable.id, b.instructorId));
    const [discipline] = await db.select().from(disciplinesTable).where(eq(disciplinesTable.id, b.disciplineId));
    const studentUser = student ? (await db.select().from(usersTable).where(eq(usersTable.id, student.userId)))[0] : null;
    const instructorUser = instructor ? (await db.select().from(usersTable).where(eq(usersTable.id, instructor.userId)))[0] : null;

    return {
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
      studentName: studentUser?.name ?? "Unknown",
      instructorName: instructorUser?.name ?? "Unknown",
      disciplineName: discipline?.name ?? "Unknown",
      createdAt: b.createdAt.toISOString(),
    };
  }));

  res.json(result);
});

router.get("/dashboard/instructor-stats", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (session.role !== "instructor") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const [instructor] = await db.select().from(instructorsTable).where(eq(instructorsTable.userId, session.userId));
  if (!instructor) {
    res.status(404).json({ error: "Instructor not found" });
    return;
  }

  const allBookings = await db.select().from(bookingsTable).where(eq(bookingsTable.instructorId, instructor.id));
  const now = new Date();

  const totalClasses = allBookings.length;
  const upcomingClasses = allBookings.filter((b) => b.scheduledAt > now && b.status === "confirmed").length;
  const completedClasses = allBookings.filter((b) => b.status === "completed").length;
  const totalEarnings = allBookings.filter((b) => b.status === "completed").reduce((sum, b) => sum + b.totalPrice, 0);
  const pendingEarnings = allBookings.filter((b) => b.status === "confirmed" && b.paymentStatus === "paid").reduce((sum, b) => sum + b.totalPrice, 0);

  res.json({
    totalClasses,
    upcomingClasses,
    completedClasses,
    totalEarnings,
    pendingEarnings,
    rating: instructor.rating,
  });
});

export default router;
