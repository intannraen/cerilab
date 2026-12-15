import { useState } from 'react';
import { Book, ReaderFontSize, ReaderTheme } from '../types/library';
import { BookOpen, Type, X } from 'lucide-react';

interface DigitalReaderModalProps {
  book: Book | null;
  onClose: () => void;
}

const THEME_STYLES: Record<
  ReaderTheme,
  {
    shell: string;
    bar: string;
    body: string;
    muted: string;
    divider: string;
  }
> = {
  light: {
    shell: 'bg-[#FFFFFF] text-[#26211E] border-[#E3DDD3]',
    bar: 'bg-[#FAF8F5] border-[#E3DDD3]',
    body: 'text-[#26211E]',
    muted: 'text-[#635B55]',
    divider: 'border-[#E3DDD3]',
  },
  cream: {
    shell: 'bg-[#FBF6EB] text-[#2B231B] border-[#E4D9C5]',
    bar: 'bg-[#F5ECD9] border-[#E4D9C5]',
    body: 'text-[#2B231B]',
    muted: 'text-[#6A5D4D]',
    divider: 'border-[#E4D9C5]',
  },
  dark: {
    shell: 'bg-[#1D1A18] text-[#EDE7DF] border-[#35302C]',
    bar: 'bg-[#26221F] border-[#35302C]',
    body: 'text-[#E7E0D7]',
    muted: 'text-[#A69C91]',
    divider: 'border-[#35302C]',
  },
};

const FONT_SIZES: Record<ReaderFontSize, { label: string; className: string }> = {
  sm: { label: 'Kecil', className: 'text-sm leading-relaxed' },
  md: { label: 'Sedang', className: 'text-[16px] leading-[1.8]' },
  lg: { label: 'Besar', className: 'text-[18px] leading-[1.85]' },
  xl: { label: 'Ekstra', className: 'text-[20px] leading-[1.85]' },
};

export function DigitalReaderModal({ book, onClose }: DigitalReaderModalProps) {
  const [theme, setTheme] = useState<ReaderTheme>('cream');
  const [fontSize, setFontSize] = useState<ReaderFontSize>('md');

  if (!book) return null;

  const styles = THEME_STYLES[theme];
  const paragraphs = (book.chapter1Excerpt || book.synopsis)
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#26211E]/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ereader-book-title"
    >
      <div
        className={`border rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden transition-colors ${styles.shell}`}
      >
        {/* Top E-Reader Toolbar */}
        <div
          className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-4 ${styles.bar}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-4 h-4 text-[#7A2E3A] shrink-0" />
            <div className="min-w-0">
              <h2
                id="ereader-book-title"
                className="font-serif text-sm sm:text-base font-semibold truncate"
              >
                {book.title}
              </h2>
              <p className={`text-xs truncate ${styles.muted}`}>
                {book.author} · {book.genre}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Font Size Controls */}
            <div className="inline-flex items-center gap-1 border border-current/15 rounded-lg p-0.5">
              <Type className={`w-3.5 h-3.5 mx-1.5 ${styles.muted}`} aria-hidden="true" />
              {(['sm', 'md', 'lg', 'xl'] as ReaderFontSize[]).map((sizeKey) => (
                <button
                  key={sizeKey}
                  type="button"
                  onClick={() => setFontSize(sizeKey)}
                  className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    fontSize === sizeKey
                      ? 'bg-[#7A2E3A] text-white'
                      : `${styles.muted} hover:opacity-100`
                  }`}
                >
                  {FONT_SIZES[sizeKey].label}
                </button>
              ))}
            </div>

            {/* Theme Controls */}
            <div className="inline-flex items-center gap-1 border border-current/15 rounded-lg p-0.5">
              {(
                [
                  { id: 'light', label: 'Terang' },
                  { id: 'cream', label: 'Cream' },
                  { id: 'dark', label: 'Gelap' },
                ] as { id: ReaderTheme; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    theme === t.id
                      ? 'bg-[#7A2E3A] text-white'
                      : `${styles.muted} hover:opacity-100`
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup E-Reader"
              className={`p-1.5 rounded-lg ${styles.muted} hover:bg-black/5 cursor-pointer`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Reading Canvas */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-14 py-8 sm:py-12">
          <article className="max-w-2xl mx-auto space-y-5">
            <header className={`pb-5 border-b ${styles.divider}`}>
              <p className="text-[11px] uppercase tracking-widest font-medium text-[#7A2E3A]">
                CeriLib E-Reader · DDC {book.ddc}
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold mt-1.5">
                {book.title}
              </h3>
              <p className={`text-xs mt-1 ${styles.muted}`}>
                {book.author} — {book.publisher}, {book.publishedYear}
              </p>
            </header>

            <div className={`space-y-5 font-sans ${FONT_SIZES[fontSize].className} ${styles.body}`}>
              {paragraphs.map((para, idx) => {
                if (idx === 0) {
                  return (
                    <h4
                      key={idx}
                      className="font-serif text-lg sm:text-xl font-semibold text-[#7A2E3A] pt-2"
                    >
                      {para}
                    </h4>
                  );
                }
                return (
                  <p
                    key={idx}
                    className={
                      idx === 1
                        ? 'first-letter:font-serif first-letter:text-4xl first-letter:font-semibold first-letter:float-left first-letter:mr-2.5 first-letter:leading-none first-letter:text-[#7A2E3A]'
                        : ''
                    }
                  >
                    {para}
                  </p>
                );
              })}
            </div>
          </article>
        </div>

        {/* Quiet Reader Footer */}
        <div
          className={`px-6 py-3 border-t flex items-center justify-between text-xs ${styles.bar} ${styles.muted}`}
        >
          <span>Cuplikan Resmi Bab 1 · Edisi Sirkulasi CeriLib</span>
          <span className="font-mono tabular-nums">{book.pages} halaman total</span>
        </div>
      </div>
    </div>
  );
}
