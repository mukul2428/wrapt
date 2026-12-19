import { SignupInput, createUser, findUserByEmail, startSession } from "@/lib/auth";
import { body, fail, route } from "@/lib/http";

export const POST = route(async (req: Request) => {
  const input = await body(req, SignupInput);
  if (await findUserByEmail(input.email)) fail(409, "An account with this email already exists. Sign in instead.");
  const user = await createUser(input);
  await startSession(user.id);
  return Response.json({ user }, { status: 201 });
});
