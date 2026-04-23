function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function scaleFivePoint(value, weight) {
  if (value === null || value === undefined || value === "" || Number(value) <= 0) return 0;
  return ((clamp(Number(value), 1, 5) - 1) / 4) * weight;
}

function scaleCount(value, max, weight) {
  if (!value) return 0;
  return (clamp(Number(value), 0, max) / max) * weight;
}

function scaleYears(value, max, weight) {
  if (!value) return 0;
  return (clamp(Number(value), 0, max) / max) * weight;
}

export function calculateSubScore(sub) {
  const trustScore =
    (sub.licensed ? 10 : 0) +
    (sub.insured ? 10 : 0) +
    (sub.licenseNum ? 4 : 0) +
    (sub.insuranceExpiry && new Date(sub.insuranceExpiry) >= new Date() ? 6 : 0);

  const reviewQualityScore = scaleFivePoint(sub.googleRating ?? sub.rating, 18);
  const reviewVolumeScore = scaleCount(sub.googleReviews, 200, 12);
  const experienceScore = scaleYears(sub.yearsExp, 15, 10);
  const responsivenessScore = scaleFivePoint(sub.responsiveness, 10);
  const quoteClarityScore = scaleFivePoint(sub.quoteClarity, 10);
  const referencesScore = sub.referencesChecked ? 5 : 0;
  const followThroughScore =
    (sub.quoteRequested ? 4 : 0) +
    (sub.quoteReceived ? 6 : 0);

  const total = Math.round(
    trustScore +
      reviewQualityScore +
      reviewVolumeScore +
      experienceScore +
      responsivenessScore +
      quoteClarityScore +
      referencesScore +
      followThroughScore
  );

  const breakdown = [
    { key: "trust", label: "Trust", score: Math.round(trustScore), max: 30 },
    { key: "reviews", label: "Review quality", score: Math.round(reviewQualityScore), max: 18 },
    { key: "volume", label: "Review volume", score: Math.round(reviewVolumeScore), max: 12 },
    { key: "experience", label: "Experience", score: Math.round(experienceScore), max: 10 },
    { key: "responsiveness", label: "Responsiveness", score: Math.round(responsivenessScore), max: 10 },
    { key: "quoteClarity", label: "Quote clarity", score: Math.round(quoteClarityScore), max: 10 },
    { key: "references", label: "References", score: Math.round(referencesScore), max: 5 },
    { key: "followThrough", label: "Quote progress", score: Math.round(followThroughScore), max: 10 },
  ];

  const positives = [];
  const cautions = [];

  if (sub.licensed) positives.push("Licensed");
  else cautions.push("License not verified");

  if (sub.insured) positives.push("Insured");
  else cautions.push("Insurance not verified");

  if (sub.referencesChecked) positives.push("References checked");
  else cautions.push("References not checked yet");

  if (sub.googleRating >= 4.5) positives.push(`Strong Google rating (${sub.googleRating})`);
  else if (sub.googleRating && sub.googleRating < 4) cautions.push(`Lower Google rating (${sub.googleRating})`);

  if (sub.googleReviews >= 25) positives.push(`${sub.googleReviews} reviews`);
  else if (sub.googleReviews > 0 && sub.googleReviews < 10) cautions.push("Very few public reviews");

  if (Number(sub.yearsExp) >= 10) positives.push(`${sub.yearsExp} years experience`);
  else if (sub.yearsExp && Number(sub.yearsExp) < 3) cautions.push("Limited experience");

  if (Number(sub.responsiveness) >= 4) positives.push("Responds quickly");
  else if (Number(sub.responsiveness) > 0 && Number(sub.responsiveness) <= 2) cautions.push("Slow responsiveness");

  if (Number(sub.quoteClarity) >= 4) positives.push("Quote is clear");
  else if (Number(sub.quoteClarity) > 0 && Number(sub.quoteClarity) <= 2) cautions.push("Quote needs clarification");

  if (sub.quoteRequested) positives.push("Quote requested");
  else cautions.push("No quote requested yet");

  if (sub.quoteReceived) positives.push("Quote received");
  else if (sub.quoteRequested) cautions.push("Waiting on quote");

  let label = "High risk";
  let color = "#ef4444";

  if (total >= 80) {
    label = "Strong candidate";
    color = "#22c55e";
  } else if (total >= 65) {
    label = "Promising";
    color = "#84cc16";
  } else if (total >= 45) {
    label = "Needs review";
    color = "#f59e0b";
  }

  return {
    total,
    label,
    color,
    breakdown,
    positives,
    cautions,
  };
}
