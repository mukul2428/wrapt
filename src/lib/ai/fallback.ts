/**
 * Offline "quick picks": curated, deterministic-ish generators used when Claude is
 * unavailable. They keep every AI feature usable in demos and on locked-down networks.
 */
import type { Detective, Disguise, EventCopy, GiftIdeas, Hint, WishlistDraft } from "./schemas";
import { getTheme, formatMoney } from "../themes";
import type { Wishlist } from "../types";

type Idea = { title: string; ratio: number; category: string; where: string; touch: string };

const CATALOG: Record<string, { keys: string[]; ideas: Idea[] }> = {
  coffee: {
    keys: ["coffee", "caffeine", "espresso", "cafe", "latte"],
    ideas: [
      { title: "Single-origin coffee sampler from an Indian estate", ratio: 0.7, category: "Coffee", where: "speciality roaster online", touch: "Add a handwritten 'brew me on a Monday' tag" },
      { title: "Pocket pour-over kit with reusable filter", ratio: 0.9, category: "Coffee", where: "kitchenware store", touch: "Tape a mini brew guide inside the lid" },
    ],
  },
  tea: {
    keys: ["tea", "chai", "matcha"],
    ideas: [
      { title: "Darjeeling & masala chai tasting tin", ratio: 0.6, category: "Tea", where: "tea boutique", touch: "Label each tin with a mood: 'deadline', 'Friday', 'monsoon'" },
      { title: "Glass infuser bottle for loose-leaf tea", ratio: 0.8, category: "Tea", where: "online marketplace", touch: "Fill it with their first brew" },
    ],
  },
  books: {
    keys: ["book", "read", "novel", "fiction", "kindle", "poetry", "literature"],
    ideas: [
      { title: "A hand-picked paperback in their favourite genre + bookmark", ratio: 0.8, category: "Books", where: "independent bookstore", touch: "Write why you picked it on the first page" },
      { title: "Book-lover's reading light & page holder", ratio: 0.7, category: "Books", where: "online marketplace", touch: "Wrap it in pages of an old newspaper" },
    ],
  },
  music: {
    keys: ["music", "song", "guitar", "piano", "concert", "headphone", "spotify", "sing"],
    ideas: [
      { title: "Vinyl-style wall art of their favourite album", ratio: 0.8, category: "Music", where: "print-on-demand shop", touch: "Add a QR code to a playlist you made them" },
      { title: "Guitar pick keychain set / music-themed desk organiser", ratio: 0.5, category: "Music", where: "music store", touch: "Name the playlist after your secret identity" },
    ],
  },
  fitness: {
    keys: ["gym", "fitness", "yoga", "run", "workout", "cycling", "trek", "hike", "sport"],
    ideas: [
      { title: "Insulated steel bottle with time markers", ratio: 0.7, category: "Fitness", where: "sports store", touch: "Stick on a 'hydrate or die-drate' label" },
      { title: "Cork yoga block + resistance band kit", ratio: 0.9, category: "Fitness", where: "sports store", touch: "Add a 5-minute desk-stretch card" },
    ],
  },
  gaming: {
    keys: ["game", "gaming", "playstation", "xbox", "nintendo", "esports", "pc"],
    ideas: [
      { title: "XL RGB desk mat", ratio: 0.8, category: "Gaming", where: "electronics store", touch: "Hide a 'GG' note under the mat" },
      { title: "Retro pixel-art mug or controller stand", ratio: 0.6, category: "Gaming", where: "online marketplace", touch: "Wrap it like a loot box" },
    ],
  },
  tech: {
    keys: ["tech", "gadget", "code", "coding", "developer", "laptop", "phone", "keyboard"],
    ideas: [
      { title: "Cable organiser + braided fast-charge cable set", ratio: 0.6, category: "Tech", where: "electronics store", touch: "Label each cable with a silly name" },
      { title: "Foldable aluminium laptop stand", ratio: 0.95, category: "Tech", where: "online marketplace", touch: "Add a sticky note: 'for better posture & better code'" },
    ],
  },
  plants: {
    keys: ["plant", "garden", "green", "succulent", "nature", "flower"],
    ideas: [
      { title: "Low-light desk plant in a hand-painted pot", ratio: 0.6, category: "Plants", where: "local nursery", touch: "Give the plant a name and a birth certificate" },
      { title: "Grow-your-own herb kit", ratio: 0.7, category: "Plants", where: "garden store", touch: "Add a recipe that uses the herbs" },
    ],
  },
  food: {
    keys: ["cook", "bake", "food", "chocolate", "sweet", "snack", "foodie", "dessert", "spicy"],
    ideas: [
      { title: "Artisanal chocolate / regional snack hamper", ratio: 0.85, category: "Food", where: "local bakery or gourmet store", touch: "Rate each item on a tiny scorecard" },
      { title: "Spice-blend trio for home cooks", ratio: 0.6, category: "Food", where: "spice market", touch: "Include a family recipe card" },
    ],
  },
  travel: {
    keys: ["travel", "trip", "wander", "backpack", "beach", "mountain", "explore"],
    ideas: [
      { title: "Scratch-off travel map poster", ratio: 0.7, category: "Travel", where: "online marketplace", touch: "Pre-scratch a dream destination for them" },
      { title: "Packing cubes + passport holder set", ratio: 0.9, category: "Travel", where: "luggage store", touch: "Tuck in a 'next trip fund' coin" },
    ],
  },
  art: {
    keys: ["art", "draw", "paint", "sketch", "craft", "design", "doodle", "calligraphy"],
    ideas: [
      { title: "Watercolour travel set with water brush", ratio: 0.8, category: "Art", where: "art supply store", touch: "Paint the gift tag yourself (badly is fine)" },
      { title: "Premium dotted sketchbook + fineliner set", ratio: 0.7, category: "Stationery", where: "stationery store", touch: "Leave a doodle prompt on page one" },
    ],
  },
  journaling: {
    keys: ["journal", "stationery", "planner", "notebook", "write", "pen"],
    ideas: [
      { title: "Undated planner with habit trackers", ratio: 0.6, category: "Stationery", where: "stationery store", touch: "Fill in the first week with encouraging notes" },
      { title: "Fountain pen starter kit", ratio: 0.9, category: "Stationery", where: "pen shop", touch: "Write the gift note with it" },
    ],
  },
  movies: {
    keys: ["movie", "film", "series", "netflix", "anime", "bollywood", "cinema"],
    ideas: [
      { title: "Movie-night kit: gourmet popcorn, candy & a quiz card", ratio: 0.7, category: "Experience", where: "gourmet store", touch: "Add a list of 5 films you think they'd love" },
      { title: "Minimal poster of their favourite film or show", ratio: 0.6, category: "Decor", where: "print-on-demand shop", touch: "Frame it with a famous quote" },
    ],
  },
  selfcare: {
    keys: ["self-care", "selfcare", "skincare", "spa", "relax", "sleep", "candle", "wellness"],
    ideas: [
      { title: "Sleep kit: silk eye mask & lavender pillow mist", ratio: 0.8, category: "Self-care", where: "wellness store", touch: "Add a 'do not disturb' door hanger" },
      { title: "Handmade soap & bath salt set", ratio: 0.6, category: "Self-care", where: "local artisan market", touch: "Wrap in a reusable cloth (furoshiki style)" },
    ],
  },
  pets: {
    keys: ["dog", "cat", "pet", "puppy", "kitten"],
    ideas: [
      { title: "Custom pet portrait mug", ratio: 0.8, category: "Pets", where: "print-on-demand shop", touch: "Add a treat for the pet too" },
      { title: "Pet-parent gift box (toy + treats + bandana)", ratio: 0.9, category: "Pets", where: "pet store", touch: "Address the card to the pet" },
    ],
  },
  photography: {
    keys: ["photo", "camera", "photography", "film roll", "instagram"],
    ideas: [
      { title: "Clip-on phone lens kit (macro + wide)", ratio: 0.8, category: "Photography", where: "electronics store", touch: "Challenge them to a 'photo of the week'" },
      { title: "Instant-print photo album with sticky corners", ratio: 0.6, category: "Photography", where: "stationery store", touch: "Add the first photo: the office team" },
    ],
  },
  boardgames: {
    keys: ["board game", "puzzle", "cards", "chess", "quiz", "trivia", "rubik"],
    ideas: [
      { title: "Compact party card game", ratio: 0.7, category: "Games", where: "game store", touch: "Challenge them to a rematch on reveal day" },
      { title: "1000-piece puzzle of a city they love", ratio: 0.8, category: "Games", where: "online marketplace", touch: "Hide one piece and deliver it with a clue" },
    ],
  },
};

const OCCASION_SPECIALS: Record<string, Idea[]> = {
  santa: [{ title: "Personalised ceramic ornament + mini plum cake", ratio: 0.6, category: "Festive", where: "local bakery & craft fair", touch: "Write the year and a memory on the ornament" }],
  diwali: [
    { title: "Hand-painted terracotta diya set with eco wicks", ratio: 0.5, category: "Festive", where: "local artisan market", touch: "Add a sachet of rangoli colours" },
    { title: "Premium dry-fruit & mithai box", ratio: 0.9, category: "Food", where: "trusted sweet shop", touch: "Tie it with a marigold string" },
  ],
  newyear: [{ title: "2027 goal-setting planner + fancy pen", ratio: 0.7, category: "Stationery", where: "stationery store", touch: "Write their first goal: 'have the best year ever'" }],
  holi: [{ title: "Organic herbal gulal kit + thandai mix", ratio: 0.6, category: "Festive", where: "local organic store", touch: "Pack it in a white tee they can splash later" }],
  eid: [
    { title: "Medjool dates & baklava box", ratio: 0.8, category: "Food", where: "gourmet store", touch: "Slip in an Eidi envelope with a kind note" },
    { title: "Alcohol-free attar (oud or rose)", ratio: 0.9, category: "Fragrance", where: "attar shop", touch: "Choose a scent and explain why" },
  ],
  birthday: [{ title: "Custom 'birthday star' mug + cupcake", ratio: 0.6, category: "Personalised", where: "print shop & bakery", touch: "Put a candle in the cupcake on the day" }],
  farewell: [
    { title: "Team memory book with notes from everyone", ratio: 0.5, category: "Personalised", where: "DIY + print shop", touch: "Collect one line from each teammate" },
    { title: "Travel tech organiser for their next chapter", ratio: 0.8, category: "Travel", where: "luggage store", touch: "Add 'see you soon, not goodbye'" },
  ],
  anyday: [{ title: "Desk-joy box: mini plant, fancy snack and a note", ratio: 0.7, category: "Mixed", where: "local stores", touch: "Rate their desk vibe 11/10" }],
};

const REMOTE_IDEAS: Idea[] = [
  { title: "E-gift card for books or audiobooks", ratio: 1, category: "Digital gift", where: "online bookstore gift card", touch: "Send it with a list of 3 recommended titles" },
  { title: "Food-delivery voucher for a 'team lunch on me'", ratio: 1, category: "Digital gift", where: "food delivery app voucher", touch: "Schedule it for their Friday lunch" },
  { title: "Online course or masterclass voucher", ratio: 1, category: "Digital gift", where: "learning platform gift card", touch: "Pick a course that matches a 'like'" },
  { title: "Flower or plant delivery to their city", ratio: 0.9, category: "Delivered", where: "online florist that ships locally", touch: "Write the card in your secret-gifter voice" },
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function matchCategories(text: string): string[] {
  const t = text.toLowerCase();
  return Object.entries(CATALOG)
    .filter(([, v]) => v.keys.some((k) => t.includes(k)))
    .map(([k]) => k);
}

const roundPrice = (n: number) => (n >= 1000 ? Math.round(n / 50) * 50 : Math.round(n / 10) * 10);

export function giftIdeasFallback(a: {
  occasion: string;
  budget: number;
  currency: string;
  mode: string;
  wishlist: Wishlist;
  seed?: number;
}): GiftIdeas {
  const text = [...a.wishlist.likes, ...a.wishlist.items.map((i) => i.title), a.wishlist.notes].join(" ");
  const cats = matchCategories(text);
  const avoid = a.wishlist.dontBuy.map((d) => d.toLowerCase());
  const pool: Idea[] = [];

  for (const item of a.wishlist.items.slice(0, 2))
    pool.push({ title: item.title, ratio: 0.95, category: "From their wishlist", where: item.link ? "the link they shared" : "wherever it's sold", touch: "Straight from their wishlist, so add a note about why you picked it" });
  if (a.mode === "remote") pool.push(...REMOTE_IDEAS.slice(0, 2));
  for (const c of cats) pool.push(...CATALOG[c].ideas);
  pool.push(...(OCCASION_SPECIALS[a.occasion] ?? OCCASION_SPECIALS.anyday));
  if (pool.length < 6) pool.push(...CATALOG.food.ideas, ...CATALOG.plants.ideas, ...CATALOG.journaling.ideas);

  const seen = new Set<string>();
  const ideas = pool
    .filter((i) => !avoid.some((d) => d && (i.title.toLowerCase().includes(d) || i.category.toLowerCase().includes(d))))
    .filter((i) => (seen.has(i.title) ? false : (seen.add(i.title), true)))
    .slice(0, 6)
    .map((i) => {
      const liked = a.wishlist.likes.find((l) => CATALOG[cats.find((c) => CATALOG[c].ideas.includes(i)) ?? ""]?.keys.some((k) => l.toLowerCase().includes(k)));
      return {
        title: i.title,
        why: liked
          ? `They listed "${liked}" on their wishlist, so this is right up their street.`
          : i.category === "From their wishlist"
            ? "They literally asked for it. Low risk, high joy."
            : `A crowd-pleaser that fits the ${getTheme(a.occasion).label} vibe.`,
        price: roundPrice(Math.max(50, a.budget * i.ratio)),
        category: i.category,
        where: i.where,
        personalTouch: i.touch,
      };
    });

  const tips: Record<string, string> = {
    santa: "Wrap it in brown kraft paper with a sprig of pine and a red thread bow.",
    diwali: "Use a silk-print fabric wrap and tuck a mini diya on top.",
    newyear: "Gold paper, a party popper taped on, and a 'do not open till midnight' tag.",
    holi: "Wrap it in a white cotton cloth and splash it with dry gulal handprints.",
    eid: "A green or gold box with a crescent-shaped tag and a few dates on the side.",
    birthday: "Balloon-weight it: tie a balloon to the box so it floats at their desk.",
    farewell: "Make a paper-plane tag with 'next stop: greatness'.",
    anyday: "Use comic-strip paper and a sticky note that says 'just because'.",
  };
  return { ideas, wrapTip: tips[a.occasion] ?? tips.anyday };
}

export function hintFallback(a: {
  santa: { name: string; team: string; city: string; funFact: string; likes: string[] };
  boldness: "subtle" | "medium" | "bold";
  previous: string[];
  seed: number;
}): Hint {
  const s = a.santa;
  const first = s.name.trim().split(/\s+/)[0] ?? s.name;
  const like = s.likes[0];
  const pools: Record<typeof a.boldness, string[]> = {
    subtle: [
      "I've definitely said hi to you this month, maybe even this week.",
      "I'm closer than you think. Our paths cross more than you'd guess.",
      like ? `If you offered me something to do with ${like.toLowerCase()}, I'd never say no.` : "I'm the type who always says yes to snacks.",
      "I may or may not have laughed at one of your jokes in a meeting.",
      "My calendar is a mess, but your gift is the one thing I won't forget.",
    ],
    medium: [
      `My first name has ${first.length} letters. Start counting.`,
      s.city ? `Home base for me is a city that starts with "${s.city[0].toUpperCase()}".` : "I've lived in more than one city, and my favourite has great street food.",
      s.funFact ? `Here's a peek: ${paraphrase(s.funFact)}.` : "I have a hidden talent nobody at work knows about. Yet.",
      `My name ends with the letter "${first.slice(-1).toLowerCase()}".`,
    ],
    bold: [
      s.team ? `You'll find me in ${s.team}. Narrow it down from there 🕵️` : `My first name starts with "${first[0].toUpperCase()}".`,
      `My first name starts with "${first[0].toUpperCase()}". That's all you get.`,
      s.funFact ? `Fun fact you might have read somewhere: "${s.funFact}"` : `${first.length} letters, starts with "${first[0].toUpperCase()}". Go!`,
    ],
  };
  const options = pools[a.boldness].filter((h) => !a.previous.includes(h));
  return { hint: pick(options.length ? options : pools[a.boldness], a.seed) };
}

function paraphrase(fact: string): string {
  return fact.replace(/^i\s+/i, "this person ").replace(/\bmy\b/gi, "their").replace(/[.!]+$/, "").toLowerCase();
}

export function detectiveFallback(a: {
  occasion?: string;
  hints: string[];
  candidates: Array<{ name: string; team: string; city: string; funFact: string }>;
}): Detective {
  const text = a.hints.join(" ").toLowerCase();
  const scored = a.candidates.map((c) => {
    const first = c.name.trim().split(/\s+/)[0] ?? "";
    let score = 5;
    const reasons: string[] = [];
    if (c.team && text.includes(c.team.toLowerCase())) { score += 40; reasons.push(`the clues mention ${c.team}`); }
    const startsWith = text.match(/starts with (?:the letter )?"?([a-z])"?/);
    if (startsWith) {
      if (first.toLowerCase().startsWith(startsWith[1])) { score += 25; reasons.push(`the name starts with "${startsWith[1].toUpperCase()}"`); }
      if (c.city && c.city.toLowerCase().startsWith(startsWith[1]) && text.includes("city")) { score += 20; reasons.push(`${c.city} fits the city clue`); }
    }
    const letters = text.match(/(\d+)\s+letters/);
    if (letters && Number(letters[1]) === first.length) { score += 25; reasons.push(`"${first}" has ${letters[1]} letters`); }
    const ends = text.match(/ends with the letter "([a-z])"/);
    if (ends && first.toLowerCase().endsWith(ends[1])) { score += 15; reasons.push(`it ends in "${ends[1]}"`); }
    const factWords = c.funFact.toLowerCase().split(/\W+/).filter((w) => w.length > 4);
    const overlap = factWords.filter((w) => text.includes(w));
    if (overlap.length) { score += 15 * overlap.length; reasons.push(`their fun fact mentions "${overlap[0]}"`); }
    return { c, score, reasons };
  });
  scored.sort((x, y) => y.score - x.score);
  const total = scored.slice(0, 3).reduce((s, x) => s + x.score, 0) || 1;
  const suspects = scored.slice(0, 3).map((x) => ({
    name: x.c.name,
    confidence: Math.round((x.score / total) * 100),
    reasoning: x.reasons.length ? `Suspicious: ${x.reasons.join(", ")}.` : "No hard evidence, but they've been acting very innocent lately…",
  }));
  const santa = getTheme(a.occasion).santa;
  return {
    suspects,
    verdict: !a.hints.length
      ? `No clues yet! Ask your ${santa} for a hint in the chat.`
      : scored[0]?.reasons.length
        ? `The clues point to ${suspects[0]?.name ?? "someone sneaky"}, but a good ${santa} plants red herrings.`
        : `These clues are too vague to crack. Ask your ${santa} for a bolder hint! 🔍`,
  };
}

const SLANG: Array<[RegExp, string]> = [
  [/\b(?:a?ha){2,}h?\b|\blo+l+\b|\blmao\b|\brofl\b|\bhehe+\b/gi, ""],
  [/\bu\b/gi, "you"], [/\bur\b/gi, "your"], [/\br\b/gi, "are"], [/\b(?:pls|plz)\b/gi, "please"], [/\b(?:thx|thnx|tnx)\b/gi, "thanks"],
  [/\bidk\b/gi, "I don't know"], [/\bbtw\b/gi, "by the way"], [/\bomg\b/gi, "wow,"], [/\bgonna\b/gi, "going to"],
  [/\bwanna\b/gi, "want to"], [/\bya\b/gi, "you"], [/\bnd\b/gi, "and"], [/\bkk?\b/gi, "okay"], [/\bcoz|cuz\b/gi, "because"],
];

export function disguiseFallback(a: { message: string; occasion: string }): Disguise {
  let t = a.message;
  for (const [re, rep] of SLANG) t = t.replace(re, rep);
  t = t
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[!?.]{2,}/g, (m) => m[0])
    .replace(/\s+([,.!?])/g, "$1")
    .replace(/,([.!?])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim()
    .toLowerCase();
  t = t.replace(/(^|[.!?]\s+)([a-z])/g, (_, p, c) => p + c.toUpperCase()).replace(/\bi\b/g, "I");
  if (t && !/[.!?]$/.test(t)) t += ".";
  return { rewritten: `${t} (${getTheme(a.occasion).santa})` };
}

export function wishlistFallback(a: { about: string }): WishlistDraft {
  const cats = matchCategories(a.about);
  const chosen = cats.length ? cats : ["food", "plants", "journaling"];
  const phrases = a.about
    .split(/[,.;!]|\band\b|\bbut\b/i)
    .map((s) => s.replace(/^\s*(i\s*(am|'m)?\s*(a|an)?\s*(really\s+)?(love|like|enjoy|adore|into|obsessed with)?\s*)/i, "").trim())
    .filter((s) => s.length > 2 && s.length <= 28 && s.split(" ").length <= 4);
  const likes = [...new Set([...phrases, ...chosen.map((c) => CATALOG[c].keys[0])].map((s) => s.toLowerCase()))].slice(0, 8);
  const items = chosen.flatMap((c) => CATALOG[c].ideas).slice(0, 4).map((i) => ({ title: i.title, note: i.touch }));
  const dontBuy = ["Generic coffee mugs", "Scented candles", "Fridge magnets"].filter((d) => !cats.some((c) => d.toLowerCase().includes(c)));
  return { likes, items, dontBuy };
}

export function eventCopyFallback(a: { occasion: string; name: string; company: string; budget: number; currency: string }): EventCopy {
  const t = getTheme(a.occasion);
  const taglines: Record<string, string[]> = {
    santa: ["Sleigh the season, secretly.", "Ho-ho-hold the secret.", "Tinsel, mystery & good vibes only."],
    diwali: ["Light up someone's Diwali.", "Sweet surprises, brighter smiles.", "Diyas, mithai & a little mystery."],
    newyear: ["New year, new mystery.", "Pop the confetti, keep the secret.", "Countdown to a surprise."],
    holi: ["Bura na mano, gift hai!", "A splash of colour, a splash of surprise.", "Rang barse, gifts bhi."],
    eid: ["Eidi with a twist.", "Eid Mubarak, with a secret.", "Crescent moons & kind surprises."],
    birthday: ["Make a wish, someone's listening.", "Cake, candles & secret buddies.", "Party like nobody knows who."],
    farewell: ["Send them off in style.", "Not goodbye, just see-you-soon.", "One last surprise before take-off."],
    anyday: ["Any day is a gift day.", "Because 'just because' is enough.", "Small gifts, big smiles."],
  };
  const tagline = pick(taglines[a.occasion] ?? taglines.anyday, hash(a.name));
  const who = a.company ? `${a.company} fam` : "Team";
  return {
    tagline,
    inviteMessage: `${who}, ${t.emoji} ${a.name} is ON! Join, add your wishlist, and you'll secretly be someone's ${t.santa}. Budget: ${formatMoney(a.budget, a.currency)}. Takes 30 seconds: {link}`,
  };
}

export const seedOf = (s: string) => hash(s + Date.now().toString().slice(0, -4));
