export type ReviewModerationStatus = 'pending' | 'approved' | 'flagged' | 'rejected';

export interface ReviewAnalysisInput {
  placeId?: string;
  placeName?: string;
  rating: number;
  reviewText: string;
  userId?: string;
}

export interface ExistingReviewSample {
  id?: string;
  placeId?: string;
  userId?: string;
  reviewText?: string;
  review?: string;
  rating?: number;
  createdAt?: string;
}

export interface ReviewAnalysisResult {
  riskScore: number; // 0-100 risk assessment (not proof of fraud)
  status: ReviewModerationStatus;
  reasons: string[];
  factors: {
    label: string;
    impact: number;
    detail: string;
  }[];
  provider: 'gemini' | 'heuristic';
  summary: string;
}

export interface TrustScoreBreakdown {
  score: number;
  levelLabel: string;
  approvedCount: number;
  flaggedCount: number;
  rejectedCount: number;
  pendingCount: number;
  factors: {
    label: string;
    points: number;
    detail: string;
  }[];
}

const SPAM_PATTERNS = [
  /https?:\/\/\S+/i,
  /bit\.ly|tinyurl\.com|t\.me\//i,
  /\b(buy now|click here|free money|promo code|discount code|dm me|whatsapp me|telegram)\b/i,
  /\b(\+?\d{10,13})\b/,
];

const ABUSIVE_PATTERNS = [
  /\b(scamming bastards|idiot|stupid|trash|fraudsters|moron)\b/i,
];

const GENERIC_PHRASES = [
  'best place ever',
  'worst experience ever',
  'must visit',
  'highly recommend',
  'complete waste of money',
  'amazing service',
  'good food good ambience',
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

export function jaccardSimilarity(a: string, b: string): number {
  const setA = new Set(tokenize(a));
  const setB = new Set(tokenize(b));
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Deterministic rule-based risk assessment used as a transparent baseline
 * and automatic fallback when an external LLM provider is unavailable.
 */
export function analyzeReviewHeuristics(
  input: ReviewAnalysisInput,
  existingReviews: ExistingReviewSample[] = []
): ReviewAnalysisResult {
  const text = (input.reviewText || '').trim();
  const rating = Number(input.rating) || 0;
  const factors: ReviewAnalysisResult['factors'] = [];
  const reasons: string[] = [];
  let risk = 0;

  if (text.length < 20) {
    risk += 30;
    const detail = 'Review text is very short and lacks specific details.';
    reasons.push(detail);
    factors.push({ label: 'Low Detail', impact: 30, detail });
  }

  for (const pattern of SPAM_PATTERNS) {
    if (pattern.test(text)) {
      risk += 45;
      const detail = 'Contains promotional links, contact info, or spam phrasing.';
      if (!reasons.includes(detail)) reasons.push(detail);
      factors.push({ label: 'Spam / Link Pattern', impact: 45, detail });
      break;
    }
  }

  for (const pattern of ABUSIVE_PATTERNS) {
    if (pattern.test(text)) {
      risk += 35;
      const detail = 'Contains potentially abusive or harassing language.';
      reasons.push(detail);
      factors.push({ label: 'Abusive Tone', impact: 35, detail });
      break;
    }
  }

  // Repetitive wording check
  const words = tokenize(text);
  if (words.length >= 5) {
    const uniqueRatio = new Set(words).size / words.length;
    if (uniqueRatio < 0.35) {
      risk += 40;
      const detail = 'Severely repetitive vocabulary detected (very low lexical diversity).';
      reasons.push(detail);
      factors.push({ label: 'Severe Repetition', impact: 40, detail });
    } else if (uniqueRatio < 0.55) {
      risk += 25;
      const detail = 'Repetitive vocabulary detected (low lexical diversity).';
      reasons.push(detail);
      factors.push({ label: 'Repetitive Phrasing', impact: 25, detail });
    }
  }

  // Excessive exclamation / shouting
  const upperChars = text.replace(/[^A-Z]/g, '').length;
  const letterChars = text.replace(/[^A-Za-z]/g, '').length;
  if ((letterChars > 12 && upperChars / letterChars > 0.6) || /!{3,}/.test(text)) {
    risk += 20;
    const detail = 'Excessive capitalization or exclamation marks.';
    reasons.push(detail);
    factors.push({ label: 'Excessive Emphasis', impact: 20, detail });
  }

  // Generic promotional template check paired with extreme ratings
  const lower = text.toLowerCase();
  const genericMatches = GENERIC_PHRASES.filter((phrase) => lower.includes(phrase)).length;
  if (genericMatches >= 2 && (rating === 5 || rating === 1) && text.length < 100) {
    risk += 25;
    const detail = 'Generic superlatives paired with an extreme rating and minimal context.';
    reasons.push(detail);
    factors.push({ label: 'Extreme Generic Pattern', impact: 25, detail });
  }

  // Near-duplicate check against existing reviews
  for (const existing of existingReviews) {
    const existingText = (existing.reviewText || existing.review || '').trim();
    if (!existingText) continue;
    const sim = jaccardSimilarity(text, existingText);
    if (sim >= 0.75) {
      risk += 50;
      const detail = `Near-duplicate wording (${Math.round(sim * 100)}% overlap with an existing submission).`;
      reasons.push(detail);
      factors.push({ label: 'Duplicate Content', impact: 50, detail });
      break;
    }
  }

  const clampedRisk = Math.min(100, Math.max(0, risk));
  let status: ReviewModerationStatus = 'approved';
  if (clampedRisk >= 75) {
    status = 'flagged';
  } else if (clampedRisk >= 40) {
    status = 'flagged';
  } else if (clampedRisk >= 25) {
    status = 'pending';
  }

  const summary =
    reasons.length === 0
      ? 'No suspicious spam, duplicate, or repetitive patterns detected.'
      : `Risk assessment (${clampedRisk}/100): ${reasons[0]}`;

  return {
    riskScore: clampedRisk,
    status,
    reasons,
    factors,
    provider: 'heuristic',
    summary,
  };
}

/**
 * Explainable contributor trust score calculated from moderation outcomes and activity.
 */
export function calculateExplainableTrustScore(
  userReviews: Array<{ status?: string; aiRiskScore?: number }>
): TrustScoreBreakdown {
  const approvedCount = userReviews.filter((r) => r.status === 'approved').length;
  const flaggedCount = userReviews.filter((r) => r.status === 'flagged').length;
  const rejectedCount = userReviews.filter((r) => r.status === 'rejected').length;
  const pendingCount = userReviews.filter((r) => !r.status || r.status === 'pending').length;

  const baseScore = 40;
  const approvedBonus = Math.min(45, approvedCount * 9);
  const consistencyBonus = approvedCount >= 3 && flaggedCount === 0 && rejectedCount === 0 ? 15 : 0;
  const flaggedPenalty = flaggedCount * 12;
  const rejectedPenalty = rejectedCount * 20;

  const rawScore = baseScore + approvedBonus + consistencyBonus - flaggedPenalty - rejectedPenalty;
  const score = Math.max(0, Math.min(100, rawScore));

  let levelLabel = 'New Contributor';
  if (score >= 81) levelLabel = 'Elite Local';
  else if (score >= 51) levelLabel = 'Trusted Local';
  else if (score >= 21) levelLabel = 'Verified Local';

  const factors: TrustScoreBreakdown['factors'] = [
    { label: 'Base Account Score', points: baseScore, detail: 'Starting credibility baseline' },
    {
      label: 'Approved Reviews',
      points: approvedBonus,
      detail: `${approvedCount} approved submission${approvedCount === 1 ? '' : 's'} (+9 each, max +45)`,
    },
  ];

  if (consistencyBonus > 0) {
    factors.push({
      label: 'Clean Moderation Record',
      points: consistencyBonus,
      detail: '3+ approved reviews with zero flags or rejections',
    });
  }
  if (flaggedPenalty > 0) {
    factors.push({
      label: 'Flagged Submissions',
      points: -flaggedPenalty,
      detail: `${flaggedCount} flagged review${flaggedCount === 1 ? '' : 's'} (-12 each)`,
    });
  }
  if (rejectedPenalty > 0) {
    factors.push({
      label: 'Rejected Submissions',
      points: -rejectedPenalty,
      detail: `${rejectedCount} rejected review${rejectedCount === 1 ? '' : 's'} (-20 each)`,
    });
  }

  return {
    score,
    levelLabel,
    approvedCount,
    flaggedCount,
    rejectedCount,
    pendingCount,
    factors,
  };
}
