-- Personal (private) clients are retired: every client, project and task is ordinary LOG work again.
-- Runs once, on the next deploy. Nothing else changes; the columns stay for history.
UPDATE "Task" SET "privateOwnerId" = NULL WHERE "privateOwnerId" IS NOT NULL;
UPDATE "Project" SET "privateOwnerId" = NULL WHERE "privateOwnerId" IS NOT NULL;
UPDATE "Client" SET "privateOwnerId" = NULL WHERE "privateOwnerId" IS NOT NULL;
