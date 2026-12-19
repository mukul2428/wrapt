import { z } from "zod";
import { OCCASIONS } from "./themes";

export const WishlistItem = z.object({
  title: z.string().trim().min(1).max(120),
  link: z.string().trim().max(500).optional().default(""),
  note: z.string().trim().max(200).optional().default(""),
});

export const Wishlist = z.object({
  likes: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  items: z.array(WishlistItem).max(15).default([]),
  dontBuy: z.array(z.string().trim().min(1).max(60)).max(15).default([]),
  sizes: z.string().trim().max(120).default(""),
  allergies: z.string().trim().max(120).default(""),
  notes: z.string().trim().max(400).default(""),
});
export type Wishlist = z.infer<typeof Wishlist>;

export const EMPTY_WISHLIST: Wishlist = {
  likes: [],
  items: [],
  dontBuy: [],
  sizes: "",
  allergies: "",
  notes: "",
};

export const MODES = ["in_person", "remote", "hybrid"] as const;
export type Mode = (typeof MODES)[number];

export const CreateEventInput = z.object({
  occasion: z.enum(OCCASIONS),
  name: z.string().trim().min(2).max(80),
  budget: z.number().int().min(0).max(1_000_000),
  currency: z.string().trim().length(3).default("INR"),
  exchangeDate: z.string().min(8),
  joinDeadline: z.string().min(8),
  mode: z.enum(MODES).default("in_person"),
  avoidSameTeam: z.boolean().default(true),
  brandName: z.string().trim().max(60).optional().default(""),
  brandLogo: z.string().trim().max(500).optional().default(""),
  brandColor: z
    .string()
    .trim()
    .regex(/^(#[0-9a-fA-F]{6})?$/)
    .optional()
    .default(""),
  tagline: z.string().trim().max(160).optional().default(""),
  organizer: z
    .object({
      name: z.string().trim().min(1).max(60),
      email: z.string().trim().email().max(120),
      join: z.boolean(),
    })
    .optional(),
});
export type CreateEventInput = z.infer<typeof CreateEventInput>;

export const JoinInput = z.object({
  name: z.string().trim().min(1).max(60),
  email: z.string().trim().email().max(120),
  team: z.string().trim().max(60).default(""),
  city: z.string().trim().max(60).default(""),
  funFact: z.string().trim().max(160).default(""),
  avatar: z.string().trim().max(8).default("🦊"),
});

export const GIFT_STATUSES = ["none", "picked", "wrapped", "delivered"] as const;
export type GiftStatus = (typeof GIFT_STATUSES)[number];

export type EventStatus = "open" | "drawn" | "revealed";

export interface EventRow {
  id: string;
  code: string;
  admin_token: string;
  name: string;
  occasion: string;
  budget: number;
  currency: string;
  exchange_date: string;
  join_deadline: string;
  mode: Mode;
  status: EventStatus;
  avoid_same_team: number;
  brand_name: string;
  brand_logo: string;
  brand_color: string;
  tagline: string;
  parent_event_id: string | null;
  owner_id: string | null;
  created_at: string;
}

export interface ParticipantRow {
  id: string;
  event_id: string;
  token: string;
  name: string;
  email: string;
  team: string;
  city: string;
  fun_fact: string;
  avatar: string;
  wishlist: string;
  giftee_id: string | null;
  guess_id: string | null;
  gift_status: GiftStatus;
  joined_at: string;
  wishlist_at: string | null;
}

/** Public-safe projection of an event. */
export interface PublicEvent {
  code: string;
  name: string;
  occasion: string;
  budget: number;
  currency: string;
  exchangeDate: string;
  joinDeadline: string;
  mode: Mode;
  status: EventStatus;
  brandName: string;
  brandLogo: string;
  brandColor: string;
  tagline: string;
  participantCount: number;
}

export interface PublicPerson {
  id: string;
  name: string;
  team: string;
  city: string;
  funFact: string;
  avatar: string;
}
