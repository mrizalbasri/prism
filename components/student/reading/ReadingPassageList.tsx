"use client";

import {
  READING_CATEGORIES,
  READING_CATEGORY_LABELS,
  type PracticeLevel,
  type ReadingCategoryValue,
} from "@/lib/comprehension-practice";
import { PracticeMaterialList } from "../comprehension/PracticeMaterialList";
import type { ReadingPassageSummary } from "@/components/student/comprehension/types";

interface ReadingPassageListProps {
  passages: ReadingPassageSummary[];
  levelFilter: PracticeLevel | "";
  onlyNew: boolean;
  onOnlyNewChange: (checked: boolean) => void;
  categoryFilter: ReadingCategoryValue | "";
  onLevelChange: (level: PracticeLevel | "") => void;
  onCategoryChange: (category: ReadingCategoryValue | "") => void;
  onSelectPassage: (passageId: string) => void;
  isLoading: boolean;
}

export function ReadingPassageList({
  passages,
  onSelectPassage,
  ...filters
}: ReadingPassageListProps) {
  return (
    <PracticeMaterialList
      kind="reading"
      items={passages}
      categories={READING_CATEGORIES}
      labels={READING_CATEGORY_LABELS}
      onSelect={onSelectPassage}
      {...filters}
    />
  );
}
