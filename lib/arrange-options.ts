/**
 * Puts answer options in an order that depends on the question id, so the correct
 * answer is not always in the same place. A question keeps its order on every load.
 */
export function arrangeOptions(options: string[], questionId: string): string[] {
  const rank = (option: string) => {
    let hash = 2166136261;
    for (const char of `${questionId}|${option}`) {
      hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619);
    }
    // Mix the bits: ids and options that look alike must not end up in the same order
    hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
    hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
    return (hash ^ (hash >>> 16)) >>> 0;
  };
  return [...options].sort((a, b) => rank(a) - rank(b));
}
