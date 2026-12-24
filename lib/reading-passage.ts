type ReadingQuestion = { questionText: string; metadata?: unknown };

/**
 * Splits a reading question. The question bank stores the passage in the question text, as in
 * `Read the passage: "<passage>"` followed by the question, or in `metadata.passage`.
 */
export function splitReadingQuestion(text: string, knownPassage?: string) {
  const quoted = text.match(/"([\s\S]{50,})"\s*\n/) ?? text.match(/"([^"]{50,})"/);
  const passage = knownPassage ?? quoted?.[1] ?? null;
  if (!quoted || quoted[1] !== passage) return { passage, question: text };

  const question = text.slice(quoted.index! + quoted[0].length).replace(/^[\s\-:?]+/, "").trim();
  return { passage, question: question || text };
}

/**
 * Gives every reading question its own passage, so it can be shown without its neighbours.
 * A question without one ("Based on the same passage, ...") belongs to the question before it,
 * so the questions must be in the order in which they were written.
 */
export function attachPassages<T extends ReadingQuestion>(questions: T[]): T[] {
  let previous: string | null = null;
  return questions.map((question) => {
    const metadata = (question.metadata ?? {}) as { passage?: string };
    previous = splitReadingQuestion(question.questionText, metadata.passage).passage ?? previous;
    return previous ? { ...question, metadata: { ...metadata, passage: previous } } : question;
  });
}

/** Groups items by passage, in the order in which the passages first appear. */
export function groupByPassage<T>(items: T[], passageOf: (item: T) => string | null) {
  const groups = new Map<string | null, T[]>();
  for (const item of items) {
    const passage = passageOf(item);
    groups.set(passage, [...(groups.get(passage) ?? []), item]);
  }
  return [...groups].map(([passage, members]) => ({ passage, items: members }));
}
