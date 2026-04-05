import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, usersTable, instructorsTable, studentsTable, instructorDisciplinesTable } from "@workspace/db";
import {
  RegisterStudentBody,
  RegisterInstructorBody,
  LoginBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/auth/register/student", async (req, res): Promise<void> => {
  const parsed = RegisterStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, email, password, phone } = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing.length > 0) {
    res.status(400).json({ error: "Email already in use" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const [user] = await db.insert(usersTable).values({
    name,
    email,
    passwordHash,
    role: "student",
    phone: phone ?? null,
  }).returning();

  const [student] = await db.insert(studentsTable).values({
    userId: user.id,
  }).returning();

  (req.session as any).userId = user.id;
  (req.session as any).role = "student";

  res.status(201).json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      studentId: student.id,
      instructorId: null,
      instructorStatus: null,
    },
    message: "Registration successful",
  });
});

router.post("/auth/register/instructor", async (req, res): Promise<void> => {
  const parsed = RegisterInstructorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, email, password, phone, bio, hourlyRate, skills, disciplineIds } = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing.length > 0) {
    res.status(400).json({ error: "Email already in use" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const [user] = await db.insert(usersTable).values({
    name,
    email,
    passwordHash,
    role: "instructor",
    phone: phone ?? null,
  }).returning();

  const [instructor] = await db.insert(instructorsTable).values({
    userId: user.id,
    bio,
    hourlyRate,
    skills,
    status: "pending",
  }).returning();

  if (disciplineIds && disciplineIds.length > 0) {
    await db.insert(instructorDisciplinesTable).values(
      disciplineIds.map((dId) => ({ instructorId: instructor.id, disciplineId: dId }))
    );
  }

  (req.session as any).userId = user.id;
  (req.session as any).role = "instructor";

  res.status(201).json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      instructorId: instructor.id,
      studentId: null,
      instructorStatus: instructor.status,
    },
    message: "Registration successful. Your application is pending approval.",
  });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  (req.session as any).userId = user.id;
  (req.session as any).role = user.role;

  let instructorId: number | null = null;
  let studentId: number | null = null;
  let instructorStatus: string | null = null;

  if (user.role === "instructor") {
    const [instructor] = await db.select().from(instructorsTable).where(eq(instructorsTable.userId, user.id));
    if (instructor) {
      instructorId = instructor.id;
      instructorStatus = instructor.status;
    }
  } else if (user.role === "student") {
    const [student] = await db.select().from(studentsTable).where(eq(studentsTable.userId, user.id));
    if (student) studentId = student.id;
  }

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      instructorId,
      studentId,
      instructorStatus,
    },
  });
});

router.post("/auth/logout", async (req, res): Promise<void> => {
  req.session.destroy((err) => {
    if (err) {
      res.status(500).json({ error: "Could not log out" });
      return;
    }
    res.json({ success: true });
  });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (!session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, session.userId));
  if (!user) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  let instructorId: number | null = null;
  let studentId: number | null = null;
  let instructorStatus: string | null = null;

  if (user.role === "instructor") {
    const [instructor] = await db.select().from(instructorsTable).where(eq(instructorsTable.userId, user.id));
    if (instructor) {
      instructorId = instructor.id;
      instructorStatus = instructor.status;
    }
  } else if (user.role === "student") {
    const [student] = await db.select().from(studentsTable).where(eq(studentsTable.userId, user.id));
    if (student) studentId = student.id;
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    instructorId,
    studentId,
    instructorStatus,
  });
});

export default router;
