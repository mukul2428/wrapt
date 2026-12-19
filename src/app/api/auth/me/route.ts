import { connection } from "next/server";
import { currentUser } from "@/lib/auth";
import { route } from "@/lib/http";

export const GET = route(async () => {
  await connection(); // per-request: depends on the session cookie
  return Response.json({ user: await currentUser() });
});
