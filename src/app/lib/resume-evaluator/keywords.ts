const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "has",
  "have",
  "in",
  "is",
  "it",
  "its",
  "of",
  "on",
  "or",
  "that",
  "the",
  "to",
  "was",
  "were",
  "will",
  "with",
  "you",
  "your",
  "we",
  "our",
  "their",
  "they",
  "them",
  "this",
  "these",
  "those",
  "but",
  "if",
  "then",
  "than",
  "into",
  "about",
  "over",
  "under",
  "between",
  "within",
  "across",
  "per",
  "via",
  "using",
  "use",
  "used",
  "other",
  "also",
  "such",
  "not",
  "no",
]);

export const normalizeText = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9+#.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const splitToKeywords = (text: string) => {
  const tokens = normalizeText(text).split(/\s+/).filter(Boolean);
  const keywords = tokens.filter((token) => {
    if (STOP_WORDS.has(token)) return false;
    if (token.length >= 2) return true;
    return token === "c" || token === "r";
  });
  return Array.from(new Set(keywords));
};

export const parseSkillsInput = (text: string) =>
  text
    .split(/[,;\n|]/g)
    .map((skill) => skill.trim())
    .filter(Boolean);
