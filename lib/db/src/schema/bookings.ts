import { pgTable, serial, integer, text, boolean, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";
import { instructorsTable } from "./instructors";
import { disciplinesTable } from "./disciplines";
import { availabilityTable } from "./availability";

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentsTable.id),
  instructorId: integer("instructor_id").notNull().references(() => instructorsTable.id),
  disciplineId: integer("discipline_id").notNull().references(() => disciplinesTable.id),
  availabilitySlotId: integer("availability_slot_id").notNull().references(() => availabilityTable.id),
  hours: integer("hours").notNull(),
  totalPrice: real("total_price").notNull(),
  status: text("status").notNull().default("pending"), // pending | confirmed | completed | cancelled
  meetLink: text("meet_link"),
  studentConfirmed: boolean("student_confirmed").notNull().default(false),
  instructorConfirmed: boolean("instructor_confirmed").notNull().default(false),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
  notes: text("notes"),
  paymentStatus: text("payment_status").notNull().default("pending"), // pending | paid | refunded
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertBookingSchema = createInsertSchema(bookingsTable).omit({ id: true, createdAt: true, updatedAt: true, studentConfirmed: true, instructorConfirmed: true });
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookingsTable.$inferSelect;
