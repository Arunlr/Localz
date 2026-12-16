import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

app.use("*", logger(console.log));
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Service-role client (server-only, bypasses RLS safely after explicit auth checks)
const adminSupabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

async function getAuthUser(req: Request) {
  const token = req.headers.get("Authorization")?.split(" ")[1];
  if (!token) return null;
  const { data: { user }, error } = await adminSupabase.auth.getUser(token);
  if (error || !user) return null;
  return user;
}

async function isAdminUser(userId: string, authUser?: any): Promise<boolean> {
  const profile: any = await kv.get(`user:${userId}`);
  return profile?.role === "admin" || authUser?.user_metadata?.role === "admin";
}

// ========================
// AI + HEURISTIC VERIFICATION HELPERS
// ========================
const SPAM_PATTERNS = [
  /https?:\/\/\S+/i,
  /bit\.ly|tinyurl\.com|t\.me\//i,
  /\b(buy now|click here|free money|promo code|discount code|dm me|whatsapp me|telegram)\b/i,
  /\b(\+?\d{10,13})\b/,
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function jaccardSimilarity(a: string, b: string): number {
  const setA = new Set(tokenize(a));
  const setB = new Set(tokenize(b));
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const t of setA) if (setB.has(t)) intersection++;
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function analyzeHeuristically(reviewText: string, rating: number, existingReviews: any[]) {
  const reasons: string[] = [];
  let risk = 0;
  const text = reviewText.trim();

  if (text.length < 20) {
    risk += 30;
    reasons.push("Review text is very short and lacks specific details.");
  }
  for (const p of SPAM_PATTERNS) {
    if (p.test(text)) {
      risk += 45;
      reasons.push("Contains promotional links, contact details, or spam phrasing.");
      break;
    }
  }
  const words = tokenize(text);
  if (words.length >= 5) {
    const uniqueRatio = new Set(words).size / words.length;
    if (uniqueRatio < 0.35) {
      risk += 40;
      reasons.push("Severely repetitive vocabulary detected.");
    } else if (uniqueRatio < 0.55) {
      risk += 25;
      reasons.push("Repetitive vocabulary detected.");
    }
  }
  if (/!{3,}/.test(text)) {
    risk += 20;
    reasons.push("Excessive punctuation detected.");
  }
  for (const existing of existingReviews) {
    const existingText = (existing.reviewText || existing.review || "").trim();
    if (existingText && jaccardSimilarity(text, existingText) >= 0.75) {
      risk += 50;
      reasons.push("Near-duplicate wording compared to an existing review.");
      break;
    }
  }

  const riskScore = Math.min(100, Math.max(0, risk));
  const status = riskScore >= 40 ? "flagged" : riskScore >= 25 ? "pending" : "approved";
  return { riskScore, status, reasons, provider: "heuristic" as const };
}

async function analyzeReview(reviewText: string, rating: number, placeName: string, existingReviews: any[]) {
  const heuristic = analyzeHeuristically(reviewText, rating, existingReviews);
  const geminiKey = Deno.env.get("GEMINI_API_KEY");
  if (!geminiKey) {
    return heuristic;
  }

  try {
    const prompt = `Assess this local place review for potential spam, bot-like repetition, promotional content, or rating manipulation. Do NOT claim absolute proof of fraud—return a risk assessment JSON object only: {"riskScore": number 0-100, "reasons": string[]}. Place: ${placeName}, Rating: ${rating}/5, Review: "${reviewText}"`;
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      },
    );

    if (!res.ok) return heuristic;
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return heuristic;
    const parsed = JSON.parse(rawText);
    const aiRisk = Math.min(100, Math.max(heuristic.riskScore, Number(parsed.riskScore) || 0));
    const reasons = Array.from(new Set([...heuristic.reasons, ...(Array.isArray(parsed.reasons) ? parsed.reasons : [])]));
    const status = aiRisk >= 40 ? "flagged" : aiRisk >= 25 ? "pending" : "approved";
    return { riskScore: aiRisk, status, reasons, provider: "gemini" as const };
  } catch {
    return heuristic;
  }
}

async function recalculateUserStats(userId: string) {
  const allReviews: any[] = (await kv.getByPrefix("review:")) || [];
  const userReviews = allReviews.filter((r) => r.userId === userId && !r.isPlaceIndex);

  const approvedCount = userReviews.filter((r) => r.status === "approved").length;
  const flaggedCount = userReviews.filter((r) => r.status === "flagged").length;
  const rejectedCount = userReviews.filter((r) => r.status === "rejected").length;

  const baseScore = 40;
  const approvedBonus = Math.min(45, approvedCount * 9);
  const consistencyBonus = approvedCount >= 3 && flaggedCount === 0 && rejectedCount === 0 ? 15 : 0;
  const trustScore = Math.max(0, Math.min(100, baseScore + approvedBonus + consistencyBonus - flaggedCount * 12 - rejectedCount * 20));

  const xp = approvedCount * 50;
  const credits = approvedCount * 10;
  const level = xp >= 1000 ? 4 : xp >= 500 ? 3 : xp >= 150 ? 2 : 1;

  const existingStats: any = (await kv.get(`user:${userId}:stats`)) || {};
  const nextStats = {
    ...existingStats,
    xp,
    credits,
    trustScore,
    level,
    reviewCount: userReviews.length,
    approvedCount,
    flaggedCount,
    rejectedCount,
    updatedAt: new Date().toISOString(),
  };
  await kv.set(`user:${userId}:stats`, nextStats);
  return nextStats;
}

async function createNotification(userId: string, type: string, title: string, message: string, relatedId?: string) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  await kv.set(`notif:${userId}:${id}`, {
    id,
    userId,
    type,
    title,
    message,
    isRead: false,
    relatedId: relatedId || null,
    createdAt: new Date().toISOString(),
  });
}

// ========================
// HEALTH
// ========================
app.get("/make-server-5bf721dd/health", (c) => c.json({ status: "ok" }));

// ========================
// AUTH — SIGN UP
// ========================
app.post("/make-server-5bf721dd/auth/signup", async (c) => {
  try {
    const { email, password, name, phone } = await c.req.json();
    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }

    const { data, error } = await adminSupabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name: name || email.split("@")[0], phone: phone || "", role: "user" },
      email_confirm: true,
    });

    if (error) return c.json({ error: error.message }, 400);

    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email,
      name: name || email.split("@")[0],
      phone: phone || "",
      city: "Bangalore",
      role: "user",
      createdAt: new Date().toISOString(),
    });

    await kv.set(`user:${data.user.id}:stats`, {
      xp: 0,
      trustScore: 40,
      verificationCount: 0,
      reviewCount: 0,
      streak: 0,
      level: 1,
      credits: 0,
    });

    await createNotification(
      data.user.id,
      "system",
      "Welcome to LOCALZ",
      "Your account is active. Submit genuine local place reviews to earn XP and build your trust score.",
    );

    return c.json({ success: true, userId: data.user.id });
  } catch (err: any) {
    return c.json({ error: `Signup failed: ${err.message}` }, 500);
  }
});

// ========================
// PLACES
// ========================
app.get("/make-server-5bf721dd/places", async (c) => {
  try {
    const places = await kv.getByPrefix("place:");
    return c.json({ places });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.get("/make-server-5bf721dd/places/:id", async (c) => {
  try {
    const place = await kv.get(`place:${c.req.param("id")}`);
    if (!place) return c.json({ error: "Place not found" }, 404);
    return c.json({ place });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.post("/make-server-5bf721dd/places", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);

    const body = await c.req.json();
    if (!body.name || !body.type || !body.address) {
      return c.json({ error: "Place name, type, and address are required" }, 400);
    }

    const id = body.id || `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const place = {
      ...body,
      id,
      createdBy: authUser.id,
      updatedAt: new Date().toISOString(),
    };
    await kv.set(`place:${id}`, place);
    return c.json({ success: true, id, place });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

// ========================
// REVIEWS & AI MODERATION
// ========================
app.get("/make-server-5bf721dd/reviews", async (c) => {
  try {
    const all = (await kv.getByPrefix("review:")) || [];
    const reviews = all.filter((r: any) => !r.isPlaceIndex);
    return c.json({ reviews });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.get("/make-server-5bf721dd/reviews/place/:placeId", async (c) => {
  try {
    const reviews = (await kv.getByPrefix(`review:place:${c.req.param("placeId")}:`)) || [];
    return c.json({ reviews });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.post("/make-server-5bf721dd/reviews", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);

    const body = await c.req.json();
    const reviewText = String(body.reviewText || body.review || "").trim();
    const rating = Number(body.rating);
    const placeId = String(body.placeId || "").trim();
    const placeName = String(body.placeName || "Local Place").trim();

    if (!reviewText || reviewText.length < 10) {
      return c.json({ error: "Review text must be at least 10 characters" }, 400);
    }
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return c.json({ error: "Rating must be between 1 and 5" }, 400);
    }

    const existingAll: any[] = ((await kv.getByPrefix("review:")) || []).filter((r: any) => !r.isPlaceIndex);
    if (placeId && existingAll.some((r) => r.userId === authUser.id && r.placeId === placeId)) {
      return c.json({ error: "You have already submitted a review for this place" }, 409);
    }

    const analysis = await analyzeReview(reviewText, rating, placeName, existingAll);
    const reviewId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const profile: any = await kv.get(`user:${authUser.id}`);

    const review = {
      id: reviewId,
      placeId: placeId || null,
      placeName,
      placeType: body.placeType || "other",
      city: body.city || "Bangalore",
      address: body.address || "",
      rating,
      reviewText,
      photos: Array.isArray(body.photos) ? body.photos.slice(0, 3) : [],
      userId: authUser.id,
      authorName: profile?.name || authUser.email?.split("@")[0] || "Contributor",
      status: analysis.status,
      aiRiskScore: analysis.riskScore,
      aiReasons: analysis.reasons,
      aiProvider: analysis.provider,
      rewardGranted: analysis.status === "approved",
      createdAt: new Date().toISOString(),
    };

    await kv.set(`review:${reviewId}`, review);
    if (placeId) {
      await kv.set(`review:place:${placeId}:${reviewId}`, { ...review, isPlaceIndex: true });
    }

    const stats = await recalculateUserStats(authUser.id);
    await createNotification(
      authUser.id,
      "moderation",
      analysis.status === "approved" ? "Review Approved" : "Review Queued for Moderation",
      analysis.status === "approved"
        ? `Your review for ${placeName} passed AI checks (+50 XP, +10 credits).`
        : `Your review for ${placeName} was marked as ${analysis.status} (risk ${analysis.riskScore}/100) for admin review.`,
      reviewId,
    );

    return c.json({ success: true, reviewId, review, stats });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.put("/make-server-5bf721dd/reviews/:id", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);

    const reviewId = c.req.param("id");
    const existing: any = await kv.get(`review:${reviewId}`);
    if (!existing) return c.json({ error: "Review not found" }, 404);

    const isAdmin = await isAdminUser(authUser.id, authUser);
    if (existing.userId !== authUser.id && !isAdmin) {
      return c.json({ error: "Forbidden" }, 403);
    }

    const body = await c.req.json();
    const reviewText = String(body.reviewText ?? existing.reviewText).trim();
    const rating = Number(body.rating ?? existing.rating);
    if (reviewText.length < 10 || rating < 1 || rating > 5) {
      return c.json({ error: "Invalid review text or rating" }, 400);
    }

    const existingAll: any[] = ((await kv.getByPrefix("review:")) || []).filter(
      (r: any) => !r.isPlaceIndex && r.id !== reviewId,
    );
    const analysis = await analyzeReview(reviewText, rating, existing.placeName || "Local Place", existingAll);

    const updated = {
      ...existing,
      reviewText,
      rating,
      status: analysis.status,
      aiRiskScore: analysis.riskScore,
      aiReasons: analysis.reasons,
      aiProvider: analysis.provider,
      updatedAt: new Date().toISOString(),
    };
    await kv.set(`review:${reviewId}`, updated);
    if (existing.placeId) {
      await kv.set(`review:place:${existing.placeId}:${reviewId}`, { ...updated, isPlaceIndex: true });
    }

    const stats = await recalculateUserStats(existing.userId);
    return c.json({ success: true, review: updated, stats });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.delete("/make-server-5bf721dd/reviews/:id", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);

    const reviewId = c.req.param("id");
    const existing: any = await kv.get(`review:${reviewId}`);
    if (!existing) return c.json({ error: "Review not found" }, 404);

    const isAdmin = await isAdminUser(authUser.id, authUser);
    if (existing.userId !== authUser.id && !isAdmin) {
      return c.json({ error: "Forbidden" }, 403);
    }

    await kv.del(`review:${reviewId}`);
    if (existing.placeId) {
      await kv.del(`review:place:${existing.placeId}:${reviewId}`);
    }
    const stats = await recalculateUserStats(existing.userId);
    return c.json({ success: true, stats });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

// ========================
// REQUESTS
// ========================
app.get("/make-server-5bf721dd/requests", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);

    const isAdmin = await isAdminUser(authUser.id, authUser);
    const all: any[] = (await kv.getByPrefix("request:")) || [];
    const requests = isAdmin ? all : all.filter((r) => r.userId === authUser.id);
    return c.json({ requests });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.post("/make-server-5bf721dd/requests", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);

    const body = await c.req.json();
    if (!body.city || !body.placeType || !body.placeName) {
      return c.json({ error: "City, place type, and place name are required" }, 400);
    }

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const requestRecord = {
      id,
      userId: authUser.id,
      city: String(body.city).trim(),
      placeType: String(body.placeType).trim(),
      placeName: String(body.placeName).trim(),
      address: String(body.address || "").trim(),
      priorities: Array.isArray(body.priorities) ? body.priorities : [],
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    await kv.set(`request:${id}`, requestRecord);
    await createNotification(
      authUser.id,
      "task",
      "Verification Request Submitted",
      `Your request for ${requestRecord.placeName} (${requestRecord.city}) is queued.`,
      id,
    );
    return c.json({ success: true, request: requestRecord });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

// ========================
// USERS & NOTIFICATIONS (Owner / Admin enforced)
// ========================
app.get("/make-server-5bf721dd/users/me", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);

    const user = await kv.get(`user:${authUser.id}`);
    const stats = await kv.get(`user:${authUser.id}:stats`);
    return c.json({ user: user || { id: authUser.id, email: authUser.email, role: "user" }, stats: stats || {} });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.post("/make-server-5bf721dd/users/:userId", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);
    if (authUser.id !== c.req.param("userId")) return c.json({ error: "Forbidden" }, 403);

    const body = await c.req.json();
    const existing: any = (await kv.get(`user:${authUser.id}`)) || {};
    // Only allow safe profile fields — never trust role/xp/trustScore from client
    const updated = {
      ...existing,
      id: authUser.id,
      email: authUser.email,
      name: typeof body.name === "string" ? body.name.trim() : existing.name,
      phone: typeof body.phone === "string" ? body.phone.trim() : existing.phone,
      city: typeof body.city === "string" ? body.city.trim() : existing.city,
      updatedAt: new Date().toISOString(),
    };
    await kv.set(`user:${authUser.id}`, updated);
    return c.json({ success: true, user: updated });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.get("/make-server-5bf721dd/users/:userId/stats", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);
    const targetId = c.req.param("userId");
    const isAdmin = await isAdminUser(authUser.id, authUser);
    if (authUser.id !== targetId && !isAdmin) return c.json({ error: "Forbidden" }, 403);

    const stats = await kv.get(`user:${targetId}:stats`);
    return c.json({
      stats: stats || { xp: 0, trustScore: 40, verificationCount: 0, reviewCount: 0, streak: 0, level: 1, credits: 0 },
    });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.post("/make-server-5bf721dd/users/:userId/stats", async (c) => {
  const authUser = await getAuthUser(c.req.raw);
  if (!authUser) return c.json({ error: "Unauthorized" }, 401);
  return c.json({ error: "Stats are computed server-side from verified activity" }, 403);
});

app.get("/make-server-5bf721dd/users/:userId/rewards", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);
    const targetId = c.req.param("userId");
    const isAdmin = await isAdminUser(authUser.id, authUser);
    if (authUser.id !== targetId && !isAdmin) return c.json({ error: "Forbidden" }, 403);

    const rewards = await kv.getByPrefix(`reward:${targetId}:`);
    return c.json({ rewards });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.get("/make-server-5bf721dd/notifications", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);
    const notifications = ((await kv.getByPrefix(`notif:${authUser.id}:`)) || []).sort(
      (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    return c.json({ notifications });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.post("/make-server-5bf721dd/notifications/:id/read", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);
    const key = `notif:${authUser.id}:${c.req.param("id")}`;
    const existing: any = await kv.get(key);
    if (!existing) return c.json({ error: "Notification not found" }, 404);
    await kv.set(key, { ...existing, isRead: true });
    return c.json({ success: true });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

// ========================
// ADMIN ENDPOINTS (Strict role === 'admin')
// ========================
app.get("/make-server-5bf721dd/admin/overview", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);
    if (!(await isAdminUser(authUser.id, authUser))) return c.json({ error: "Forbidden" }, 403);

    const { data: { users } } = await adminSupabase.auth.admin.listUsers();
    const allReviews: any[] = ((await kv.getByPrefix("review:")) || []).filter((r: any) => !r.isPlaceIndex);
    const allPlaces: any[] = (await kv.getByPrefix("place:")) || [];
    const allRequests: any[] = (await kv.getByPrefix("request:")) || [];

    return c.json({
      counts: {
        users: users?.length || 0,
        places: allPlaces.length,
        reviews: allReviews.length,
        approved: allReviews.filter((r) => r.status === "approved").length,
        pending: allReviews.filter((r) => r.status === "pending").length,
        flagged: allReviews.filter((r) => r.status === "flagged").length,
        rejected: allReviews.filter((r) => r.status === "rejected").length,
        requests: allRequests.length,
      },
      reviews: allReviews,
    });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.post("/make-server-5bf721dd/admin/reviews/:id/moderate", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);
    if (!(await isAdminUser(authUser.id, authUser))) return c.json({ error: "Forbidden" }, 403);

    const reviewId = c.req.param("id");
    const existing: any = await kv.get(`review:${reviewId}`);
    if (!existing) return c.json({ error: "Review not found" }, 404);

    const { status, note } = await c.req.json();
    if (!["approved", "rejected", "flagged"].includes(status)) {
      return c.json({ error: "Invalid moderation status" }, 400);
    }

    const updated = {
      ...existing,
      status,
      moderationNote: note || "",
      moderatedBy: authUser.id,
      moderatedAt: new Date().toISOString(),
    };
    await kv.set(`review:${reviewId}`, updated);
    if (existing.placeId) {
      await kv.set(`review:place:${existing.placeId}:${reviewId}`, { ...updated, isPlaceIndex: true });
    }

    if (existing.userId) {
      await recalculateUserStats(existing.userId);
      await createNotification(
        existing.userId,
        "moderation",
        `Review ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        `An administrator marked your review for ${existing.placeName} as ${status}.`,
        reviewId,
      );
    }

    return c.json({ success: true, review: updated });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.get("/make-server-5bf721dd/admin/users", async (c) => {
  try {
    const authUser = await getAuthUser(c.req.raw);
    if (!authUser) return c.json({ error: "Unauthorized" }, 401);
    if (!(await isAdminUser(authUser.id, authUser))) return c.json({ error: "Forbidden" }, 403);

    const { data: { users }, error } = await adminSupabase.auth.admin.listUsers();
    if (error) return c.json({ error: error.message }, 500);
    return c.json({ users });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

app.get("/make-server-5bf721dd/leaderboard", async (c) => {
  try {
    const leaderboard = await kv.get("leaderboard");
    return c.json({ leaderboard: leaderboard || [] });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

Deno.serve(app.fetch);
