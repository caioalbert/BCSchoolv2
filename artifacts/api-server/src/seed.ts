import { db, disciplinesTable, usersTable } from "@workspace/db";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  // Create admin user
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, "admin@educonnect.com")).limit(1);
  if (existing.length === 0) {
    const passwordHash = await bcrypt.hash("admin123", 10);
    await db.insert(usersTable).values({
      name: "Administrador",
      email: "admin@educonnect.com",
      passwordHash,
      role: "admin",
    });
    console.log("Admin user created: admin@educonnect.com / admin123");
  } else {
    console.log("Admin user already exists");
  }

  // Create disciplines
  const disciplines = [
    { name: "JavaScript", description: "Desenvolvimento com JavaScript moderno, ES6+, async/await e ecossistema", category: "Desenvolvimento Web" },
    { name: "TypeScript", description: "Tipagem estatica, generics, decorators e boas praticas com TypeScript", category: "Desenvolvimento Web" },
    { name: "React", description: "Biblioteca para interfaces, hooks, context API e state management", category: "Desenvolvimento Web" },
    { name: "Node.js", description: "Backend com Node.js, Express, APIs REST e arquitetura de microservices", category: "Desenvolvimento Web" },
    { name: "Python", description: "Programacao em Python para web, automacao, scripts e ciencia de dados", category: "Programacao" },
    { name: "Java", description: "Linguagem Java, POO, Spring Boot e desenvolvimento enterprise", category: "Programacao" },
    { name: "Docker", description: "Containerizacao de aplicacoes, Docker Compose e gestao de ambientes", category: "DevOps" },
    { name: "Kubernetes", description: "Orquestracao de containers, deployments e gestao de clusters", category: "DevOps" },
    { name: "AWS", description: "Servicos da Amazon Web Services: EC2, S3, Lambda e arquitetura cloud", category: "Cloud" },
    { name: "Git & GitHub", description: "Controle de versao, branching strategies, pull requests e CI/CD", category: "Ferramentas" },
    { name: "SQL", description: "Banco de dados relacionais, queries, joins e otimizacao de performance", category: "Banco de Dados" },
    { name: "PostgreSQL", description: "Banco de dados PostgreSQL avancado, indices, particionamento e tuning", category: "Banco de Dados" },
  ];

  for (const disc of disciplines) {
    const existing = await db.select().from(disciplinesTable).where(eq(disciplinesTable.name, disc.name)).limit(1);
    if (existing.length === 0) {
      await db.insert(disciplinesTable).values(disc);
      console.log(`Created discipline: ${disc.name}`);
    }
  }

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
