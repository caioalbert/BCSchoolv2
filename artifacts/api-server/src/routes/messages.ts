import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, messagesTable, usersTable } from "@workspace/db";
import { SendMessageBody, ReplyMessageParams, ReplyMessageBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/messages", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (!session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  let messages;
  if (session.role === "admin") {
    messages = await db.select().from(messagesTable).orderBy(desc(messagesTable.createdAt));
  } else {
    messages = await db.select().from(messagesTable).where(eq(messagesTable.senderId, session.userId)).orderBy(desc(messagesTable.createdAt));
  }

  const result = await Promise.all(messages.map(async (m) => {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, m.senderId));
    return {
      id: m.id,
      senderId: m.senderId,
      senderName: user?.name ?? "Unknown",
      senderRole: user?.role ?? "unknown",
      subject: m.subject,
      content: m.content,
      replyContent: m.replyContent,
      repliedAt: m.repliedAt?.toISOString() ?? null,
      createdAt: m.createdAt.toISOString(),
    };
  }));

  res.json(result);
});

router.post("/messages", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (!session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [message] = await db.insert(messagesTable).values({
    senderId: session.userId,
    subject: parsed.data.subject,
    content: parsed.data.content,
  }).returning();

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, session.userId));

  res.status(201).json({
    id: message.id,
    senderId: message.senderId,
    senderName: user?.name ?? "Unknown",
    senderRole: user?.role ?? "unknown",
    subject: message.subject,
    content: message.content,
    replyContent: message.replyContent,
    repliedAt: null,
    createdAt: message.createdAt.toISOString(),
  });
});

router.post("/messages/:id/reply", async (req, res): Promise<void> => {
  const session = req.session as any;
  if (session.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const params = ReplyMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = ReplyMessageBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [message] = await db.update(messagesTable)
    .set({ replyContent: body.data.content, repliedAt: new Date() })
    .where(eq(messagesTable.id, params.data.id))
    .returning();

  if (!message) {
    res.status(404).json({ error: "Message not found" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, message.senderId));

  res.json({
    id: message.id,
    senderId: message.senderId,
    senderName: user?.name ?? "Unknown",
    senderRole: user?.role ?? "unknown",
    subject: message.subject,
    content: message.content,
    replyContent: message.replyContent,
    repliedAt: message.repliedAt?.toISOString() ?? null,
    createdAt: message.createdAt.toISOString(),
  });
});

export default router;
