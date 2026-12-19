import { LoginInput, clearFailures, findUserByEmail, recordFailure, startSession, tooManyAttempts, verifyPassword } from "@/lib/auth";
import { body, fail, route } from "@/lib/http";

export const POST = route(async (req: Request) => {
  const { email, password } = await body(req, LoginInput);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const keys = [`e:${email}`, `ip:${ip}`];
  if (keys.some(tooManyAttempts)) fail(429, "Too many attempts. Try again in a few minutes.");

  const user = await findUserByEmail(email);
  // Verify even when the user is missing, so response time doesn't reveal which emails exist.
  const ok = await verifyPassword(password, user?.password_hash ?? "scrypt$AAAAAAAAAAAAAAAAAAAAAA==$" + "A".repeat(86) + "==");
  if (!user || !ok) {
    keys.forEach(recordFailure);
    fail(401, "Wrong email or password.");
  }
  keys.forEach(clearFailures);
  await startSession(user.id);
  return Response.json({ user: { id: user.id, email: user.email, name: user.name } });
});
