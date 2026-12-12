import { describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { hashPassword, toSessionUser } from "@/server/auth";
import { createClient, createProject, getClient, listProjects, updateProject } from "@/server/services/clients";
import { createTask, listTasks } from "@/server/services/tasks";
import { addPostImage, getFeed } from "@/server/services/social";
import { portalOverview } from "@/server/services/portal-data";
import { as, EMAILS, expectError } from "../helpers/fixtures";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");
const png = () => new File([PNG], "x.png", { type: "image/png" });

async function secondAm() {
  const email = `am.${Math.random().toString(36).slice(2, 8)}@log.local`;
  const u = await db.user.create({ data: { name: "Second AM", email, role: "ACCOUNT_MANAGER", passwordHash: await hashPassword("Second-AM-Pass-2026") }, include: { department: true } });
  return toSessionUser(u);
}

describe("a project with more than one account manager", () => {
  it("every account manager on the project sees it, manages its tasks and edits its grid; admins and the client see all of it", async () => {
    const admin = await as(EMAILS.admin), am = await as(EMAILS.am), am2 = await secondAm();
    const client = await createClient(admin, { name: `Shared client ${Math.random().toString(36).slice(2, 7)}`, accountManagerId: am.id });
    const project = await createProject(admin, { name: "Shared feed", clientId: client.id, kind: "SOCIAL_MEDIA", postCount: 4, accountManagerId: am.id, coManagerIds: [am2.id, am.id] });
    // The main account manager is never repeated in the extra list.
    expect((await db.project.findUniqueOrThrow({ where: { id: project.id }, include: { coManagers: true } })).coManagers.map((m) => m.id)).toEqual([am2.id]);

    // The co-manager sees the project and its client, and gets the project's work.
    expect((await listProjects(am2)).map((p) => p.id)).toContain(project.id);
    expect((await getClient(am2, client.id)).projects.map((p) => p.id)).toEqual([project.id]);
    const task = await createTask(am2, { title: "Shoot for the feed", projectId: project.id });
    expect((await listTasks(am, { projectId: project.id })).items.map((t) => t.id)).toContain(task.id);

    // Both upload to the grid; the admin and the client's dashboard see both images.
    const [p1, p2] = (await getFeed(am, project.id)).posts;
    expect((await getFeed(am2, project.id)).canEdit).toBe(true);
    await addPostImage(am, project.id, p1!.id, png());
    await addPostImage(am2, project.id, p2!.id, png());
    expect((await getFeed(admin, project.id)).posts.filter((p) => p.media.length)).toHaveLength(2);
    const shown = (await portalOverview(client.id)).projects.find((p) => p.id === project.id)!;
    expect(shown.posts.filter((p) => p.media.length)).toHaveLength(2);

    // Only administrators change who manages the project; a co-manager can still edit its details.
    await expectError(updateProject(am2, project.id, { coManagerIds: [] }), "FORBIDDEN");
    await updateProject(am2, project.id, { notes: "Shoot on Sunday" });
    await updateProject(admin, project.id, { coManagerIds: [] });
    expect((await listProjects(am2)).map((p) => p.id)).not.toContain(project.id);
    await expectError(getFeed(am2, project.id), "NOT_FOUND");
  });

  it("an account manager not on the project still can't see it", async () => {
    const admin = await as(EMAILS.admin), am = await as(EMAILS.am), outsider = await secondAm();
    const client = await createClient(admin, { name: `Solo client ${Math.random().toString(36).slice(2, 7)}`, accountManagerId: am.id });
    const project = await createProject(admin, { name: "Solo", clientId: client.id, accountManagerId: am.id });
    expect((await listProjects(outsider)).map((p) => p.id)).not.toContain(project.id);
    await expectError(createTask(outsider, { title: "Sneaky", projectId: project.id }), "FORBIDDEN");
    await expectError(createProject(am, { name: "Self-added", clientId: client.id, coManagerIds: [outsider.id] }), "FORBIDDEN");
  });
});
