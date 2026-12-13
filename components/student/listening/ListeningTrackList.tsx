"use client";

import {
  LISTENING_CATEGORIES,
  LISTENING_CATEGORY_LABELS,
  type ListeningCategoryValue,
  type PracticeLevel,
} from "@/lib/comprehension-practice";
import { PracticeMaterialList } from "../comprehension/PracticeMaterialList";
import type { ListeningTrackSummary } from "@/components/student/comprehension/types";

interface ListeningTrackListProps {
  tracks: ListeningTrackSummary[];
  levelFilter: PracticeLevel | "";
  onlyNew: boolean;
  onOnlyNewChange: (checked: boolean) => void;
  categoryFilter: ListeningCategoryValue | "";
  onLevelChange: (level: PracticeLevel | "") => void;
  onCategoryChange: (category: ListeningCategoryValue | "") => void;
  onSelectTrack: (trackId: string) => void;
  isLoading: boolean;
}

export function ListeningTrackList({
  tracks,
  onSelectTrack,
  ...filters
}: ListeningTrackListProps) {
  return (
    <PracticeMaterialList
      kind="listening"
      items={tracks}
      categories={LISTENING_CATEGORIES}
      labels={LISTENING_CATEGORY_LABELS}
      onSelect={onSelectTrack}
      {...filters}
    />
  );
}
