import { pgTable, serial, integer, primaryKey } from "drizzle-orm/pg-core";
import { instructorsTable } from "./instructors";
import { disciplinesTable } from "./disciplines";

export const instructorDisciplinesTable = pgTable("instructor_disciplines", {
  id: serial("id").primaryKey(),
  instructorId: integer("instructor_id").notNull().references(() => instructorsTable.id),
  disciplineId: integer("discipline_id").notNull().references(() => disciplinesTable.id),
});

export type InstructorDiscipline = typeof instructorDisciplinesTable.$inferSelect;
