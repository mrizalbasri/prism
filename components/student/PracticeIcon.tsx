import Image from 'next/image';

export type PracticeArt =
  | 'campus' | 'technology' | 'dialogue' | 'announcement'
  | 'vocabulary' | 'grammar' | 'reading' | 'listening' | 'writing' | 'speaking'
  | 'kingfisher-study' | 'kingfisher-cheer' | 'kingfisher-review'
  | 'academic' | 'business' | 'technical' | 'accuracy' | 'hint' | 'assessment'
  | 'kingfisher' | 'streak' | 'star' | 'trophy' | 'complete';

export function PracticeIcon({ name, size, className = '' }: {
  name: PracticeArt;
  size: number;
  className?: string;
}) {
  return (
    <Image
      src={`/practice/${name}.webp`}
      alt=""
      width={size}
      height={size}
      unoptimized
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
