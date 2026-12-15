import { useEffect, useState } from 'react';
import { BookGenre } from '../types/library';

interface BookCoverProps {
  coverDataUrl?: string;
  title: string;
  author: string;
  genre: BookGenre;
  publisher?: string;
  publishedYear?: number;
  className?: string;
  compact?: boolean;
}

interface GenrePalette {
  bg: string;
  accent: string;
  band: string;
  text: string;
  muted: string;
}

const GENRE_PALETTES: Record<BookGenre, GenrePalette> = {
  'Fiksi & Sastra': {
    bg: 'bg-[#F5EFEA]',
    accent: 'text-[#7A2E3A]',
    band: 'bg-[#7A2E3A]',
    text: 'text-[#26211E]',
    muted: 'text-[#635B55]',
  },
  'Sejarah & Budaya': {
    bg: 'bg-[#F2ECE2]',
    accent: 'text-[#8C3F2B]',
    band: 'bg-[#8C3F2B]',
    text: 'text-[#26211E]',
    muted: 'text-[#635B55]',
  },
  'Pengembangan Diri': {
    bg: 'bg-[#EEF2EC]',
    accent: 'text-[#3F6253]',
    band: 'bg-[#3F6253]',
    text: 'text-[#26211E]',
    muted: 'text-[#5A625B]',
  },
  'Bisnis & Ekonomi': {
    bg: 'bg-[#F4EFE6]',
    accent: 'text-[#6E4B2A]',
    band: 'bg-[#6E4B2A]',
    text: 'text-[#26211E]',
    muted: 'text-[#635B55]',
  },
  'Teknologi & Sains': {
    bg: 'bg-[#EDF0F2]',
    accent: 'text-[#2E4C5E]',
    band: 'bg-[#2E4C5E]',
    text: 'text-[#26211E]',
    muted: 'text-[#586066]',
  },
  'Referensi & Pendidikan': {
    bg: 'bg-[#F1EEF2]',
    accent: 'text-[#5A3E52]',
    band: 'bg-[#5A3E52]',
    text: 'text-[#26211E]',
    muted: 'text-[#635B55]',
  },
};

export function BookCover({
  coverDataUrl,
  title,
  author,
  genre,
  publisher,
  publishedYear,
  className = '',
  compact = false,
}: BookCoverProps) {
  const [imgError, setImgError] = useState(false);
  const palette = GENRE_PALETTES[genre] || GENRE_PALETTES['Fiksi & Sastra'];

  useEffect(() => {
    setImgError(false);
  }, [coverDataUrl]);

  const resolvedSrc = coverDataUrl
    ? coverDataUrl.startsWith('data:')
      ? coverDataUrl
      : encodeURI(coverDataUrl)
    : undefined;

  if (resolvedSrc && !imgError) {
    return (
      <div
        className={`relative aspect-[3/4] w-full overflow-hidden bg-[#F4F0EA] border border-[#E3DDD3] ${className}`}
      >
        <img
          src={resolvedSrc}
          alt={`Sampul buku ${title}`}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden border border-[#E3DDD3] ${palette.bg} flex flex-col justify-between ${
        compact ? 'p-2.5' : 'p-5'
      } ${className}`}
    >
      {/* Top Archival Band & Spine Rule */}
      <div
        aria-hidden="true"
        className={`absolute top-0 left-0 right-0 h-1.5 ${palette.band}`}
      />
      <div
        aria-hidden="true"
        className="absolute top-0 bottom-0 left-2.5 w-[1px] bg-[#26211E]/10"
      />

      {/* Genre Kicker */}
      <div className={compact ? 'pl-2 pt-0.5' : 'pl-3 pt-1'}>
        <p
          className={`uppercase tracking-wider font-medium ${palette.accent} ${
            compact ? 'text-[8px] leading-tight' : 'text-[10px]'
          } truncate`}
        >
          {genre}
        </p>
      </div>

      {/* Central Title & Author */}
      <div className={`my-auto ${compact ? 'pl-2' : 'pl-3 space-y-2.5'}`}>
        {!compact && <div className={`w-7 h-[2px] ${palette.band}`} />}
        <h3
          className={`font-serif font-semibold leading-snug ${palette.text} ${
            compact ? 'text-[10px] line-clamp-3' : 'text-lg line-clamp-4'
          }`}
        >
          {title}
        </h3>
        {!compact && (
          <p className={`text-xs font-medium ${palette.muted} line-clamp-2`}>
            {author}
          </p>
        )}
      </div>

      {/* Footer Edition Line */}
      {!compact && (
        <div className="pl-3 pt-2 border-t border-[#26211E]/10 flex items-center justify-between gap-2 text-[10px] text-[#635B55]">
          <span className="truncate">{publisher || 'Edisi Digital'}</span>
          {publishedYear && (
            <span className="font-mono tabular-nums shrink-0">{publishedYear}</span>
          )}
        </div>
      )}
    </div>
  );
}
