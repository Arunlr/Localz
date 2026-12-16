import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeReviewHeuristics,
  calculateExplainableTrustScore,
  jaccardSimilarity,
} from './reviewModeration';

test('approves detailed genuine review with zero spam signals', () => {
  const result = analyzeReviewHeuristics({
    placeId: 'h1',
    placeName: 'Grand Plaza Hotel',
    rating: 4,
    reviewText:
      'Stayed here for two nights during a business trip. Rooms were clean, WiFi speed was reliable for video calls, and breakfast had good options.',
  });

  assert.equal(result.status, 'approved');
  assert.equal(result.riskScore, 0);
  assert.equal(result.reasons.length, 0);
  assert.equal(result.provider, 'heuristic');
});

test('flags spam review containing promotional links and keywords', () => {
  const result = analyzeReviewHeuristics({
    placeId: 'h1',
    placeName: 'Grand Plaza Hotel',
    rating: 5,
    reviewText: 'Click here https://spam.example.com and whatsapp me for promo code!',
  });

  assert.equal(result.status, 'flagged');
  assert.ok(result.riskScore >= 40);
  assert.ok(result.reasons.some((r) => r.toLowerCase().includes('spam')));
});

test('flags near-duplicate review text using Jaccard similarity', () => {
  const existing = [
    {
      id: 'r1',
      placeId: 'h1',
      reviewText:
        'Clean rooms, friendly front desk staff, and convenient Indiranagar metro access within five minutes walking distance.',
    },
  ];

  const result = analyzeReviewHeuristics(
    {
      placeId: 'h1',
      rating: 5,
      reviewText:
        'Clean rooms, friendly front desk staff, and convenient Indiranagar metro access within five minutes walking.',
    },
    existing
  );

  assert.ok(jaccardSimilarity(existing[0].reviewText, 'Clean rooms, friendly front desk staff, and convenient Indiranagar metro access within five minutes walking.') >= 0.75);
  assert.equal(result.status, 'flagged');
  assert.ok(result.reasons.some((r) => r.toLowerCase().includes('duplicate')));
});

test('flags ultra-short or repetitive reviews', () => {
  const shortRes = analyzeReviewHeuristics({
    rating: 5,
    reviewText: 'Good place.',
  });
  assert.ok(shortRes.riskScore >= 30);

  const repetitiveRes = analyzeReviewHeuristics({
    rating: 5,
    reviewText: 'good food good food good food good food good food good food',
  });
  assert.equal(repetitiveRes.status, 'flagged');
});

test('computes explainable trust score with consistency bonus and penalties', () => {
  const trusted = calculateExplainableTrustScore([
    { status: 'approved' },
    { status: 'approved' },
    { status: 'approved' },
  ]);
  assert.equal(trusted.score, 40 + 27 + 15);
  assert.equal(trusted.levelLabel, 'Elite Local');
  assert.ok(trusted.factors.some((f) => f.label === 'Clean Moderation Record'));

  const penalized = calculateExplainableTrustScore([
    { status: 'approved' },
    { status: 'flagged' },
    { status: 'rejected' },
  ]);
  assert.equal(penalized.score, 40 + 9 - 12 - 20);
  assert.equal(penalized.flaggedCount, 1);
  assert.equal(penalized.rejectedCount, 1);
});
