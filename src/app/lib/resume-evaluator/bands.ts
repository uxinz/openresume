export const getScoreBand = (score: number) => {
  if (score >= 85) return "Strong";
  if (score >= 70) return "Competitive";
  if (score >= 50) return "Developing";
  return "Needs Work";
};
