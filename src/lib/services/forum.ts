export function forumNudges(content: string) {
  const nudges: string[] = [];
  if (content.includes("```")) {
    nudges.push("Prefer a hint or explanation over a complete solution.");
  }
  if (/^(answer|solution)\s*:/i.test(content.trim())) {
    nudges.push("Frame your response as a question or guiding hint.");
  }
  return nudges;
}
