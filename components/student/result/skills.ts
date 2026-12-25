export type SkillKey = "vocabulary" | "grammar" | "listening" | "reading" | "writing" | "speaking";
export type SkillScores = Record<SkillKey, number>;

/** The six skills in test order, with the icon and colours used on the result page. */
export const SKILLS: { key: SkillKey; name: string; icon: string; tile: string; bar: string }[] = [
  { key: "vocabulary", name: "Vocabulary", icon: "style", tile: "bg-blue-50 text-blue-600 border-blue-200", bar: "bg-blue-500" },
  { key: "grammar", name: "Grammar", icon: "spellcheck", tile: "bg-purple-50 text-purple-700 border-purple-200", bar: "bg-purple-500" },
  { key: "listening", name: "Listening", icon: "headphones", tile: "bg-teal-50 text-teal-800 border-teal-200", bar: "bg-teal-500" },
  { key: "reading", name: "Reading", icon: "menu_book", tile: "bg-green-50 text-green-800 border-green-200", bar: "bg-green-500" },
  { key: "writing", name: "Writing", icon: "edit_document", tile: "bg-orange-50 text-orange-800 border-orange-200", bar: "bg-orange-500" },
  { key: "speaking", name: "Speaking", icon: "record_voice_over", tile: "bg-red-50 text-red-700 border-red-200", bar: "bg-red-500" },
];
