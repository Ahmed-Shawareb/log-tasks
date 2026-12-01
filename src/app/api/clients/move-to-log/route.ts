import { z } from "zod";
import { body, route } from "@/server/api";
import { moveToCompany } from "@/server/services/clients";

// The owner makes personal clients ordinary LOG clients: { clientId } for one, {} for all of them.
export const POST = route(async ({ req, user }) => moveToCompany(user, (await body(req, z.object({ clientId: z.string().optional() }))).clientId));
