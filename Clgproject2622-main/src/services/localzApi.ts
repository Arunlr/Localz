import { callServer, getSafeSession } from '@/utils/supabase/client';
import {
  analyzeReviewHeuristics,
  calculateExplainableTrustScore,
  type ReviewAnalysisResult,
  type ReviewModerationStatus,
  type TrustScoreBreakdown,
} from '@/app/utils/reviewModeration';

export interface PlaceRecord {
  id: string;
  name: string;
  type: string;
  address: string;
  city: string;
  latitude?: number;
  longitude?: number;
  rating: number;
  verificationCount: number;
  verified: boolean;
  trending?: boolean;
  price?: string;
  image?: string;
  amenities: string[];
  description: string;
  hours?: string;
  phone?: string;
  dietType?: 'veg' | 'non-veg';
  createdAt?: string;
}

export interface ReviewRecord {
  id: string;
  placeId: string | null;
  placeName: string;
  placeType: string;
  city: string;
  address: string;
  rating: number;
  reviewText: string;
  photos: string[];
  userId: string;
  authorName: string;
  status: ReviewModerationStatus;
  aiRiskScore: number;
  aiReasons: string[];
  aiProvider: 'gemini' | 'heuristic';
  moderationNote?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface VerificationRequestRecord {
  id: string;
  userId: string;
  city: string;
  placeType: string;
  placeName: string;
  address: string;
  priorities: string[];
  status: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  type: 'moderation' | 'reward' | 'system' | 'task';
  title: string;
  message: string;
  isRead: boolean;
  relatedId?: string | null;
  createdAt: string;
}

function normalizeReview(raw: any): ReviewRecord {
  return {
    id: String(raw.id),
    placeId: raw.placeId ?? null,
    placeName: raw.placeName || 'Local Place',
    placeType: raw.placeType || 'other',
    city: raw.city || 'Bangalore',
    address: raw.address || '',
    rating: Number(raw.rating) || 0,
    reviewText: raw.reviewText || raw.review || '',
    photos: Array.isArray(raw.photos) ? raw.photos : [],
    userId: String(raw.userId || ''),
    authorName: raw.authorName || 'Contributor',
    status: (raw.status as ReviewModerationStatus) || 'pending',
    aiRiskScore: Number(raw.aiRiskScore ?? raw.riskScore ?? 0),
    aiReasons: Array.isArray(raw.aiReasons) ? raw.aiReasons : [],
    aiProvider: raw.aiProvider === 'gemini' ? 'gemini' : 'heuristic',
    moderationNote: raw.moderationNote || '',
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt,
  };
}

export async function fetchAllPlaces(): Promise<PlaceRecord[]> {
  const data = await callServer('/places');
  const rawPlaces = Array.isArray(data?.places) ? data.places : [];
  return rawPlaces.map((p: any) => ({
    ...p,
    rating: Number(p.rating) || 0,
    verificationCount: Number(p.verificationCount) || 0,
    amenities: Array.isArray(p.amenities) ? p.amenities : [],
    description: p.description || '',
    city: p.city || 'Bangalore',
  }));
}

export async function createPlaceRecord(place: Partial<PlaceRecord> & { name: string; type: string; address: string }) {
  return callServer('/places', {
    method: 'POST',
    body: JSON.stringify(place),
  });
}

export async function fetchAllReviews(): Promise<ReviewRecord[]> {
  const data = await callServer('/reviews');
  const rawList = Array.isArray(data?.reviews) ? data.reviews : [];
  return rawList
    .filter((r: any) => !r.isPlaceIndex && (r.reviewText || r.review))
    .map(normalizeReview)
    .sort((a: ReviewRecord, b: ReviewRecord) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function fetchPlaceReviews(placeId: string): Promise<ReviewRecord[]> {
  const all = await fetchAllReviews();
  return all.filter((r) => r.placeId === placeId);
}

export async function submitReviewRecord(input: {
  placeId?: string | null;
  placeName: string;
  placeType: string;
  city: string;
  address: string;
  rating: number;
  reviewText: string;
  photos?: string[];
  authorName?: string;
}): Promise<{ review: ReviewRecord; analysis: ReviewAnalysisResult }> {
  const existingReviews = await fetchAllReviews();
  const session = await getSafeSession();
  const currentUserId = session?.user?.id;

  if (input.placeId && currentUserId) {
    const duplicate = existingReviews.find(
      (r) => r.userId === currentUserId && r.placeId === input.placeId
    );
    if (duplicate) {
      throw new Error('You have already submitted a review for this place.');
    }
  }

  const localAnalysis = analyzeReviewHeuristics(
    {
      placeId: input.placeId || undefined,
      placeName: input.placeName,
      rating: input.rating,
      reviewText: input.reviewText,
      userId: currentUserId,
    },
    existingReviews
  );

  const response = await callServer('/reviews', {
    method: 'POST',
    body: JSON.stringify({
      ...input,
      aiRiskScore: localAnalysis.riskScore,
      aiReasons: localAnalysis.reasons,
      aiProvider: localAnalysis.provider,
    }),
  });

  const savedReview = response?.review
    ? normalizeReview(response.review)
    : normalizeReview({
        id: response?.reviewId || String(Date.now()),
        ...input,
        userId: currentUserId || '',
        authorName: input.authorName || 'Contributor',
        status: localAnalysis.status,
        aiRiskScore: localAnalysis.riskScore,
        aiReasons: localAnalysis.reasons,
        aiProvider: localAnalysis.provider,
        createdAt: new Date().toISOString(),
      });

  return {
    review: savedReview,
    analysis: {
      ...localAnalysis,
      riskScore: savedReview.aiRiskScore,
      status: savedReview.status,
      reasons: savedReview.aiReasons,
      provider: savedReview.aiProvider,
    },
  };
}

export async function updateReviewRecord(
  reviewId: string,
  updates: { reviewText: string; rating: number }
) {
  return callServer(`/reviews/${reviewId}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export async function deleteReviewRecord(reviewId: string) {
  return callServer(`/reviews/${reviewId}`, {
    method: 'DELETE',
  });
}

export async function updateUserProfileRecord(
  userId: string,
  updates: { name: string; phone: string; city: string }
) {
  return callServer(`/users/${userId}`, {
    method: 'POST',
    body: JSON.stringify(updates),
  });
}

export async function fetchUserStatsAndTrust(userId: string): Promise<{
  stats: any;
  reviews: ReviewRecord[];
  trustBreakdown: TrustScoreBreakdown;
}> {
  const [statsRes, allReviews] = await Promise.all([
    callServer(`/users/${userId}/stats`).catch(() => ({ stats: {} })),
    fetchAllReviews().catch(() => [] as ReviewRecord[]),
  ]);

  const userReviews = allReviews.filter((r) => r.userId === userId);
  const trustBreakdown = calculateExplainableTrustScore(userReviews);

  const serverStats = statsRes?.stats || {};
  const computedXp = userReviews.filter((r) => r.status === 'approved').length * 50;
  const xp = Math.max(Number(serverStats.xp) || 0, computedXp);
  const credits = Math.max(Number(serverStats.credits) || 0, userReviews.filter((r) => r.status === 'approved').length * 10);

  return {
    stats: {
      ...serverStats,
      xp,
      credits,
      trustScore: trustBreakdown.score,
      reviewCount: userReviews.length,
      level: xp >= 1000 ? 4 : xp >= 500 ? 3 : xp >= 150 ? 2 : 1,
    },
    reviews: userReviews,
    trustBreakdown,
  };
}

export async function fetchVerificationRequests(userId: string): Promise<VerificationRequestRecord[]> {
  try {
    const data = await callServer('/requests');
    if (Array.isArray(data?.requests)) {
      return data.requests;
    }
  } catch (err: any) {
    if (err?.status !== 404) throw err;
  }

  // Fallback to live deployed /verifications/request-<userId> prefix when upgraded /requests route isn't deployed yet
  const data = await callServer(`/verifications/request-${userId}`);
  const list = Array.isArray(data?.verifications) ? data.verifications : [];
  return list.map((v: any) => ({
    id: v.id,
    userId: v.userId,
    city: v.city || '',
    placeType: v.placeType || '',
    placeName: v.placeName || '',
    address: v.address || '',
    priorities: Array.isArray(v.priorities) ? v.priorities : [],
    status: v.status || 'pending',
    createdAt: v.createdAt || new Date().toISOString(),
  }));
}

export async function submitVerificationRequest(
  userId: string,
  payload: { city: string; placeType: string; placeName: string; address: string; priorities: string[] }
): Promise<VerificationRequestRecord> {
  try {
    const data = await callServer('/requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (data?.request) return data.request;
  } catch (err: any) {
    if (err?.status !== 404) throw err;
  }

  // Live deployed Edge Function fallback using /verifications
  const data = await callServer('/verifications', {
    method: 'POST',
    body: JSON.stringify({
      placeId: `request-${userId}`,
      ...payload,
      status: 'pending',
    }),
  });
  return {
    id: data?.verificationId || String(Date.now()),
    userId,
    ...payload,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
}

export async function fetchUserNotifications(userId: string): Promise<NotificationRecord[]> {
  try {
    const data = await callServer('/notifications');
    if (Array.isArray(data?.notifications)) {
      return data.notifications;
    }
  } catch {
    // Derive real notifications from the user's persisted reviews when /notifications isn't deployed yet
  }

  const allReviews = await fetchAllReviews().catch(() => [] as ReviewRecord[]);
  const mine = allReviews.filter((r) => r.userId === userId);
  return mine.slice(0, 10).map((r) => ({
    id: `review-notif-${r.id}`,
    userId,
    type: 'moderation',
    title:
      r.status === 'approved'
        ? 'Review Approved'
        : r.status === 'flagged'
        ? 'Review Flagged for Moderation'
        : r.status === 'rejected'
        ? 'Review Rejected'
        : 'Review Pending Review',
    message: `${r.placeName}: status is ${r.status} (risk ${r.aiRiskScore}/100).`,
    isRead: false,
    relatedId: r.id,
    createdAt: r.createdAt,
  }));
}

export async function markNotificationRead(notificationId: string) {
  try {
    await callServer(`/notifications/${notificationId}/read`, { method: 'POST' });
  } catch {
    // Ignore if derived client-side before Edge Function redeploy
  }
}

export async function fetchAdminOverview(): Promise<{
  counts: {
    users: number;
    places: number;
    reviews: number;
    approved: number;
    pending: number;
    flagged: number;
    rejected: number;
    requests: number;
  };
  reviews: ReviewRecord[];
  users: any[];
  serverBackedAdmin: boolean;
}> {
  try {
    const [overview, usersRes] = await Promise.all([
      callServer('/admin/overview'),
      callServer('/admin/users').catch(() => ({ users: [] })),
    ]);
    return {
      counts: overview.counts,
      reviews: (overview.reviews || []).map(normalizeReview),
      users: usersRes?.users || [],
      serverBackedAdmin: true,
    };
  } catch (err: any) {
    if (err?.status === 403 || err?.status === 401) throw err;
    // If upgraded /admin/overview route isn't deployed yet, fetch real reviews & places + /admin/users
    const [places, reviews, usersRes] = await Promise.all([
      fetchAllPlaces().catch(() => []),
      fetchAllReviews().catch(() => []),
      callServer('/admin/users').catch(() => ({ users: [] })),
    ]);
    return {
      counts: {
        users: usersRes?.users?.length || 0,
        places: places.length,
        reviews: reviews.length,
        approved: reviews.filter((r) => r.status === 'approved').length,
        pending: reviews.filter((r) => r.status === 'pending').length,
        flagged: reviews.filter((r) => r.status === 'flagged').length,
        rejected: reviews.filter((r) => r.status === 'rejected').length,
        requests: 0,
      },
      reviews,
      users: usersRes?.users || [],
      serverBackedAdmin: false,
    };
  }
}

export async function moderateReviewAdmin(
  reviewId: string,
  status: 'approved' | 'rejected' | 'flagged',
  note?: string
) {
  return callServer(`/admin/reviews/${reviewId}/moderate`, {
    method: 'POST',
    body: JSON.stringify({ status, note: note || '' }),
  });
}
