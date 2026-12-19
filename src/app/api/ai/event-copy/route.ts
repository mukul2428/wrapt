import { z } from "zod";
import { eventCopy } from "@/lib/ai";
import { body, route } from "@/lib/http";
import { OCCASIONS } from "@/lib/themes";

const Input = z.object({
  occasion: z.enum(OCCASIONS),
  name: z.string().trim().min(1).max(80),
  company: z.string().trim().max(60).default(""),
  budget: z.number().int().min(0).max(1_000_000),
  currency: z.string().length(3).default("INR"),
  date: z.string().max(40).default(""),
});

export const POST = route(async (req: Request) => {
  return Response.json(await eventCopy(await body(req, Input)));
});
