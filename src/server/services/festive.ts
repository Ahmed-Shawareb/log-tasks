import "server-only";
import { db } from "@/lib/db";
import { festiveMessage, festivePart, pickCraft, type FestiveMessage } from "@/lib/festive";
import { isAccountManager, isAdmin, isDeptManager, managedBy, notPlan, taskScope, type SessionUser } from "../permissions";

/** Below this, a number reads as a complaint rather than a thank-you, so it is left out. */
const MIN_STAT = 3;

/** This person's holiday greeting, or null outside the season. A greeting must never stop the app from opening. */
export async function festiveFor(user: SessionUser, now = new Date()): Promise<FestiveMessage | null> {
  const part = festivePart(now);
  if (!part) return null;
  try {
    const [me, recent] = await Promise.all([
      db.user.findUnique({ where: { id: user.id }, select: { title: true } }),
      db.task.findMany({ where: { assigneeId: user.id }, select: { title: true, stage: true, type: { select: { stages: true } } }, orderBy: { createdAt: "desc" }, take: 60 }),
    ]);
    const steps = recent.map((t) => (t.stage !== null ? t.type?.stages[t.stage] : null) ?? t.title);
    const craft = pickCraft({ role: user.role, title: me?.title, departmentKey: user.departmentKey, steps });
    return festiveMessage(part, user.name, craft, await statFor(user));
  } catch (e) {
    console.error("[festive] greeting without details", e);
    return festiveMessage(part, user.name, pickCraft(user));
  }
}

async function statFor(user: SessionUser): Promise<FestiveMessage["stat"]> {
  const approved = { status: "APPROVED" as const };
  let value: number, label: string;
  if (isAccountManager(user)) {
    value = await db.project.count({ where: managedBy(user.id) });
    label = "projects in your hands";
  } else if (isAdmin(user) || isDeptManager(user)) {
    value = await db.task.count({ where: { AND: [taskScope(user), notPlan, approved] } });
    label = "tasks your team got approved";
  } else {
    value = await db.task.count({ where: { AND: [{ assigneeId: user.id }, notPlan, approved] } });
    label = "of your tasks approved";
  }
  return value >= MIN_STAT ? { value, label } : null;
}
