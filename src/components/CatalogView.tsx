import { useMemo, useState } from 'react';
import {
  Book,
  BOOK_GENRES,
  HoldQueueItem,
  LibraryAccount,
  LoanRecord,
} from '../types/library';
import { BookCover } from './BookCover';
import { BookOpen, Clock, Search, X } from 'lucide-react';

interface CatalogViewProps {
  books: Book[];
  loans: LoanRecord[];
  holds: HoldQueueItem[];
  activeAccount: LibraryAccount | null;
  onSelectBook: (book: Book) => void;
  onBorrowAction: (book: Book) => void;
  onReadBook: (book: Book) => void;
  onOpenMemberAuth: () => void;
}

export function CatalogView({
  books,
  loans,
  holds,
  activeAccount,
  onSelectBook,
  onBorrowAction,
  onReadBook,
  onOpenMemberAuth,
}: CatalogViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('Semua Genre');

  const stats = useMemo(() => {
    const totalTitles = books.length;
    const totalAvailableLicenses = books.reduce(
      (sum, b) => sum + b.availableQuota,
      0,
    );
    const activeLoansTotal = loans.filter((l) => l.status === 'borrowed').length;
    return { totalTitles, totalAvailableLicenses, activeLoansTotal };
  }, [books, loans]);

  const activeBorrowedByMe = useMemo(() => {
    if (!activeAccount) return new Set<string>();
    return new Set(
      loans
        .filter(
          (l) => l.accountId === activeAccount.id && l.status === 'borrowed',
        )
        .map((l) => l.bookId),
    );
  }, [loans, activeAccount]);

  const holdsCountByBook = useMemo(() => {
    const map = new Map<string, number>();
    for (const h of holds) {
      map.set(h.bookId, (map.get(h.bookId) || 0) + 1);
    }
    return map;
  }, [holds]);

  const genreCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('Semua Genre', books.length);
    for (const g of BOOK_GENRES) counts.set(g, 0);
    for (const b of books) {
      counts.set(b.genre, (counts.get(b.genre) || 0) + 1);
    }
    return counts;
  }, [books]);

  const popularBooks = useMemo(
    () => books.filter((b) => b.isPopular),
    [books],
  );

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books.filter((book) => {
      const matchesGenre =
        selectedGenre === 'Semua Genre' || book.genre === selectedGenre;
      const matchesQuery =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q) ||
        book.ddc.toLowerCase().includes(q);
      return matchesGenre && matchesQuery;
    });
  }, [books, selectedGenre, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
      {/* 1. Serious & Functional Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b border-[#E3DDD3] pb-10">
        <div className="lg:col-span-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-widest font-medium text-[#7A2E3A]">
              Perpustakaan Digital Umum · Layanan Sirkulasi Terpadu
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#26211E] leading-[1.16] text-balance">
              Koleksi E-Book Terkurasi untuk Membaca, Menelaah, dan Merawat Pengetahuan.
            </h1>
            <p className="text-sm sm:text-base text-[#635B55] max-w-2xl leading-relaxed">
              Pinjam terbitan digital berlisensi resmi selama 3 hingga 14 hari, ikuti antrean otomatis saat kuota penuh, dan baca langsung melalui ruang baca CeriLib yang nyaman.
            </p>
          </div>

          {/* Instant Search Bar */}
          <div className="relative max-w-xl">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-[#635B55] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul buku, penulis, atau nomor ISBN..."
              aria-label="Cari judul, penulis, atau ISBN"
              className="w-full pl-11 pr-10 py-3 bg-white border border-[#E3DDD3] rounded-xl text-sm text-[#26211E] placeholder:text-[#8E847C] focus:outline-none focus:border-[#7A2E3A] focus:ring-2 focus:ring-[#7A2E3A]/15 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Bersihkan pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#635B55] hover:text-[#26211E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Real-Time Library Circulation Statistics */}
        <div className="lg:col-span-4 bg-white border border-[#E3DDD3] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wider text-[#635B55] font-medium">
              Ringkasan Sirkulasi Terkini
            </p>
            {activeAccount ? (
              <p className="text-xs text-[#635B55]">
                Pemustaka aktif:{' '}
                <span className="font-medium text-[#26211E]">{activeAccount.email}</span>
              </p>
            ) : (
              <div className="flex items-center justify-between gap-2 text-xs text-[#635B55]">
                <span>Mode Pengunjung (Belum Masuk)</span>
                <button
                  type="button"
                  onClick={onOpenMemberAuth}
                  className="font-semibold text-[#7A2E3A] hover:underline cursor-pointer"
                >
                  Masuk (Email)
                </button>
              </div>
            )}
          </div>

          <div className="divide-y divide-[#EFEAE2]">
            <div className="py-3 flex items-baseline justify-between gap-4">
              <span className="text-xs text-[#635B55]">Total Judul Koleksi</span>
              <span className="font-mono tabular-nums text-2xl font-semibold text-[#26211E]">
                {stats.totalTitles}
              </span>
            </div>
            <div className="py-3 flex items-baseline justify-between gap-4">
              <span className="text-xs text-[#635B55]">Stok Lisensi Tersedia</span>
              <span className="font-mono tabular-nums text-2xl font-semibold text-[#3F6253]">
                {stats.totalAvailableLicenses}
              </span>
            </div>
            <div className="pt-3 flex items-baseline justify-between gap-4">
              <span className="text-xs text-[#635B55]">Buku Sedang Dipinjam</span>
              <span className="font-mono tabular-nums text-2xl font-semibold text-[#7A2E3A]">
                {stats.activeLoansTotal}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured / Popular Collection Strip (shown when search is empty) */}
      {!searchQuery && selectedGenre === 'Semua Genre' && popularBooks.length > 0 && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-widest font-medium text-[#9E4732]">
                Pilihan Redaksi
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#26211E] mt-1">
                Buku Unggulan & Populer
              </h2>
            </div>
            <p className="text-xs text-[#635B55] font-mono tabular-nums">
              {popularBooks.length} judul unggulan dengan sirkulasi tertinggi
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {popularBooks.map((book) => {
              const isAvailable = book.availableQuota > 0;
              const isBorrowedByMe = activeBorrowedByMe.has(book.id);
              const queueCount = holdsCountByBook.get(book.id) || 0;

              return (
                <article
                  key={book.id}
                  className="group bg-white border border-[#E3DDD3] rounded-xl overflow-hidden flex flex-col transition-all duration-150 hover:-translate-y-0.5 hover:border-[#C9BFAF]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2E3A] cursor-pointer"
                  >
                    <BookCover
                      coverDataUrl={book.coverDataUrl}
                      title={book.title}
                      author={book.author}
                      genre={book.genre}
                      publisher={book.publisher}
                      publishedYear={book.publishedYear}
                    />
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-medium text-[#635B55] truncate">
                        {book.genre}
                      </p>
                      <h3 className="font-serif text-sm font-semibold text-[#26211E] leading-snug line-clamp-2 mt-1">
                        <button
                          type="button"
                          onClick={() => onSelectBook(book)}
                          className="text-left hover:text-[#7A2E3A] cursor-pointer"
                        >
                          {book.title}
                        </button>
                      </h3>
                      <p className="text-xs text-[#635B55] mt-0.5 truncate">
                        {book.author}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#EFEAE2] space-y-2.5">
                      <p className="text-[11px] font-mono tabular-nums font-medium">
                        {isAvailable ? (
                          <span className="text-[#3F6253]">
                            Tersedia ({book.availableQuota}/{book.totalQuota})
                          </span>
                        ) : (
                          <span className="text-[#9F2B2B]">
                            Stok Habis / Antre ({queueCount})
                          </span>
                        )}
                      </p>

                      {isBorrowedByMe ? (
                        <button
                          type="button"
                          onClick={() => onReadBook(book)}
                          className="w-full py-1.5 px-3 rounded-lg border border-[#7A2E3A] text-[#7A2E3A] text-xs font-medium hover:bg-[#7A2E3A]/5 transition-colors cursor-pointer"
                        >
                          Baca Buku
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onBorrowAction(book)}
                          className={`w-full py-1.5 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                            isAvailable
                              ? 'bg-[#7A2E3A] text-white hover:bg-[#64242E]'
                              : 'bg-[#FAF8F5] border border-[#E3DDD3] text-[#26211E] hover:bg-[#EFEAE2]'
                          }`}
                        >
                          {isAvailable ? 'Pinjam Buku' : 'Ikut Antrean'}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Display Buku Berdasarkan Genre (Interactive Genre Filter Bar + Catalog Grid) */}
      <section id="katalog-genre" className="space-y-6 scroll-mt-20">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-widest font-medium text-[#7A2E3A]">
                Katalog Berdasarkan Subjek
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#26211E] mt-1">
                Telusuri Koleksi per Genre
              </h2>
            </div>
            <p className="text-xs text-[#635B55] font-mono tabular-nums">
              Menampilkan {filteredBooks.length} dari {books.length} judul
            </p>
          </div>

          {/* Interactive Genre Filter Tabs with Live Counts */}
          <div
            role="tablist"
            aria-label="Filter genre buku"
            className="flex flex-wrap items-center gap-2"
          >
            {(['Semua Genre', ...BOOK_GENRES] as const).map((genre) => {
              const active = selectedGenre === genre;
              const count = genreCounts.get(genre) || 0;
              return (
                <button
                  key={genre}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setSelectedGenre(genre)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#7A2E3A] text-white'
                      : 'bg-white border border-[#E3DDD3] text-[#635B55] hover:text-[#26211E] hover:bg-[#F3EFE8]'
                  }`}
                >
                  <span>{genre}</span>{' '}
                  <span
                    className={`font-mono tabular-nums ml-1 ${
                      active ? 'text-white/85' : 'text-[#635B55]'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Book Grid */}
        {filteredBooks.length === 0 ? (
          <div className="bg-white border border-[#E3DDD3] rounded-2xl p-12 text-center space-y-3">
            <BookOpen className="w-8 h-8 text-[#7A2E3A] mx-auto opacity-80" />
            <h3 className="font-serif text-lg font-semibold text-[#26211E]">
              Tidak Ada Judul yang Cocok
            </h3>
            <p className="text-sm text-[#635B55] max-w-md mx-auto">
              Tidak ditemukan buku untuk kata kunci "{searchQuery}" pada kategori {selectedGenre}.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedGenre('Semua Genre');
              }}
              className="px-4 py-2 rounded-lg border border-[#E3DDD3] bg-[#FAF8F5] text-xs font-medium text-[#26211E] hover:bg-[#EFEAE2] cursor-pointer"
            >
              Tampilkan Semua Koleksi
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredBooks.map((book) => {
              const isAvailable = book.availableQuota > 0;
              const isBorrowedByMe = activeBorrowedByMe.has(book.id);
              const queueCount = holdsCountByBook.get(book.id) || 0;

              return (
                <article
                  key={book.id}
                  className="group bg-white border border-[#E3DDD3] rounded-xl overflow-hidden flex flex-col transition-all duration-150 hover:-translate-y-0.5 hover:border-[#C9BFAF]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2E3A] cursor-pointer"
                  >
                    <BookCover
                      coverDataUrl={book.coverDataUrl}
                      title={book.title}
                      author={book.author}
                      genre={book.genre}
                      publisher={book.publisher}
                      publishedYear={book.publishedYear}
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      {/* Clean unboxed editorial metadata */}
                      <div className="flex items-center justify-between gap-2 text-xs text-[#635B55]">
                        <span className="font-medium text-[#7A2E3A] truncate">
                          {book.genre}
                        </span>
                        <span className="font-mono tabular-nums text-[11px] shrink-0">
                          DDC {book.ddc}
                        </span>
                      </div>

                      <h3 className="font-serif text-lg font-semibold text-[#26211E] leading-snug line-clamp-2">
                        <button
                          type="button"
                          onClick={() => onSelectBook(book)}
                          className="text-left hover:text-[#7A2E3A] transition-colors cursor-pointer"
                        >
                          {book.title}
                        </button>
                      </h3>

                      <p className="text-xs text-[#635B55]">
                        {book.author} · {book.publisher},{' '}
                        <span className="font-mono tabular-nums">{book.publishedYear}</span>
                      </p>

                      <p className="text-xs text-[#635B55] line-clamp-2 leading-relaxed">
                        {book.synopsis}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-[#EFEAE2] flex items-center justify-between gap-3">
                      <div className="text-xs font-mono tabular-nums">
                        {isAvailable ? (
                          <span className="text-[#3F6253] font-medium">
                            Tersedia {book.availableQuota}/{book.totalQuota}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#9F2B2B] font-medium">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Antrean ({queueCount})</span>
                          </span>
                        )}
                      </div>

                      {isBorrowedByMe ? (
                        <button
                          type="button"
                          onClick={() => onReadBook(book)}
                          className="px-3.5 py-1.5 rounded-lg border border-[#7A2E3A] text-[#7A2E3A] text-xs font-medium hover:bg-[#7A2E3A]/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Baca Buku
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onBorrowAction(book)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isAvailable
                              ? 'bg-[#7A2E3A] text-white hover:bg-[#64242E]'
                              : 'bg-[#FAF8F5] border border-[#E3DDD3] text-[#26211E] hover:bg-[#EFEAE2]'
                          }`}
                        >
                          {isAvailable ? 'Pinjam Buku' : 'Ikut Antrean'}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
