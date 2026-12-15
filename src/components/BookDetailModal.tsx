import { useState } from 'react';
import {
  Book,
  HoldQueueItem,
  LibraryAccount,
  LoanRecord,
} from '../types/library';
import { BookCover } from './BookCover';
import { formatIndonesianDate } from '../services/libraryService';
import { BookOpen, Calendar, CheckCircle2, Clock, X } from 'lucide-react';

interface BookDetailModalProps {
  book: Book | null;
  activeAccount: LibraryAccount | null;
  activeLoanForBook: LoanRecord | undefined;
  bookHolds: HoldQueueItem[];
  onClose: () => void;
  onBorrow: (book: Book, durationDays: number) => void;
  onJoinHold: (book: Book) => void;
  onCancelHold: (holdId: string) => void;
  onReadBook: (book: Book) => void;
  onRequireMemberLogin: (reason: string) => void;
}

export function BookDetailModal({
  book,
  activeAccount,
  activeLoanForBook,
  bookHolds,
  onClose,
  onBorrow,
  onJoinHold,
  onCancelHold,
  onReadBook,
  onRequireMemberLogin,
}: BookDetailModalProps) {
  const [durationDays, setDurationDays] = useState<number>(7);

  if (!book) return null;

  const isAvailable = book.availableQuota > 0;
  const myHoldIndex = activeAccount
    ? bookHolds.findIndex((h) => h.accountId === activeAccount.id)
    : -1;
  const myHold = myHoldIndex >= 0 ? bookHolds[myHoldIndex] : undefined;
  const estimatedDueDate = new Date(Date.now() + durationDays * 86400000);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#26211E]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-detail-title"
    >
      <div className="bg-[#FAF8F5] border border-[#E3DDD3] rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-xl">
        {/* Sticky Top Bar */}
        <div className="px-6 py-4 bg-white border-b border-[#E3DDD3] flex items-center justify-between gap-4 sticky top-0 z-10">
          <div className="text-xs text-[#635B55] flex flex-wrap items-center gap-2">
            <span className="font-medium text-[#7A2E3A]">{book.genre}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">DDC {book.ddc}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">ISBN {book.isbn}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail e-book"
            className="p-1.5 rounded-lg text-[#635B55] hover:text-[#26211E] hover:bg-[#FAF8F5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Cover & Bibliographic Strip */}
          <div className="md:col-span-5 space-y-4">
            <BookCover
              coverDataUrl={book.coverDataUrl}
              title={book.title}
              author={book.author}
              genre={book.genre}
              publisher={book.publisher}
              publishedYear={book.publishedYear}
              className="rounded-xl"
            />

            <dl className="bg-white border border-[#E3DDD3] rounded-xl divide-y divide-[#EFEAE2] text-xs">
              <div className="px-4 py-2.5 flex justify-between gap-3">
                <dt className="text-[#635B55]">Penerbit</dt>
                <dd className="font-medium text-[#26211E] text-right">{book.publisher}</dd>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-3">
                <dt className="text-[#635B55]">Tahun Terbit</dt>
                <dd className="font-mono tabular-nums font-medium text-[#26211E]">
                  {book.publishedYear}
                </dd>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-3">
                <dt className="text-[#635B55]">Klasifikasi DDC</dt>
                <dd className="font-mono tabular-nums font-medium text-[#26211E]">
                  {book.ddc}
                </dd>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-3">
                <dt className="text-[#635B55]">ISBN</dt>
                <dd className="font-mono tabular-nums font-medium text-[#26211E]">
                  {book.isbn}
                </dd>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-3">
                <dt className="text-[#635B55]">Jumlah Halaman</dt>
                <dd className="font-mono tabular-nums font-medium text-[#26211E]">
                  {book.pages} hlm
                </dd>
              </div>
              <div className="px-4 py-2.5 flex justify-between gap-3">
                <dt className="text-[#635B55]">Lisensi Tersedia</dt>
                <dd
                  className={`font-mono tabular-nums font-semibold ${
                    isAvailable ? 'text-[#3F6253]' : 'text-[#9F2B2B]'
                  }`}
                >
                  {book.availableQuota} / {book.totalQuota}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Synopsis, Excerpt & Circulation Actions */}
          <div className="md:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <h2
                  id="book-detail-title"
                  className="font-serif text-2xl sm:text-3xl font-semibold text-[#26211E] leading-tight"
                >
                  {book.title}
                </h2>
                <p className="text-sm text-[#635B55] mt-1.5">
                  Oleh <strong className="text-[#26211E] font-medium">{book.author}</strong>
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs uppercase tracking-wider font-semibold text-[#635B55]">
                  Sinopsis
                </h3>
                <p className="text-sm text-[#352F2B] leading-relaxed">{book.synopsis}</p>
              </div>

              <div className="bg-white border border-[#E3DDD3] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs uppercase tracking-wider font-semibold text-[#7A2E3A]">
                    Cuplikan Bacaan Awal
                  </h3>
                  <span className="text-[11px] text-[#635B55]">Bab 1</span>
                </div>
                <p className="text-xs text-[#635B55] leading-relaxed line-clamp-5 whitespace-pre-line">
                  {book.chapter1Excerpt}
                </p>
              </div>
            </div>

            {/* Circulation Control Box */}
            <div className="bg-white border border-[#E3DDD3] rounded-xl p-5 space-y-4">
              {activeLoanForBook && activeAccount ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-2.5 text-sm text-[#3F6253]">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">
                        Sedang dipinjam oleh {activeAccount.name}
                      </p>
                      <p className="text-xs text-[#635B55] font-mono tabular-nums mt-0.5">
                        Jatuh tempo: {formatIndonesianDate(activeLoanForBook.dueAt)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onReadBook(book)}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#7A2E3A] text-white text-sm font-medium hover:bg-[#64242E] transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Baca Buku di E-Reader</span>
                  </button>
                </div>
              ) : isAvailable ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#26211E]">
                      Pilih Durasi Peminjaman
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#3F6253] font-medium">
                      {book.availableQuota} dari {book.totalQuota} lisensi tersedia
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {[3, 7, 14].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setDurationDays(days)}
                        className={`py-2 px-3 rounded-lg text-xs font-mono tabular-nums font-medium transition-colors cursor-pointer ${
                          durationDays === days
                            ? 'bg-[#7A2E3A] text-white'
                            : 'bg-[#FAF8F5] border border-[#E3DDD3] text-[#26211E] hover:bg-[#EFEAE2]'
                        }`}
                      >
                        {days} Hari
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#635B55] font-mono tabular-nums">
                    <Calendar className="w-4 h-4 text-[#7A2E3A]" />
                    <span>Batas pengembalian: {formatIndonesianDate(estimatedDueDate)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!activeAccount) {
                        onRequireMemberLogin(
                          `Masuk dengan email Anda terlebih dahulu untuk meminjam "${book.title}".`,
                        );
                        return;
                      }
                      onBorrow(book, durationDays);
                    }}
                    className="w-full px-5 py-2.5 rounded-lg bg-[#7A2E3A] text-white text-sm font-medium hover:bg-[#64242E] transition-colors cursor-pointer"
                  >
                    {activeAccount ? 'Pinjam Buku' : 'Masuk (Email) untuk Pinjam Buku'}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-start gap-2.5 text-xs text-[#9F2B2B]">
                    <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">
                        Seluruh kuota lisensi ({book.totalQuota}) sedang dipinjam
                      </p>
                      <p className="text-[#635B55] mt-0.5 font-mono tabular-nums">
                        Jumlah pemustaka dalam antrean saat ini: {bookHolds.length}
                      </p>
                    </div>
                  </div>

                  {myHold ? (
                    <div className="space-y-2.5">
                      <p className="text-xs font-medium text-[#7A2E3A] bg-[#FAF8F5] border border-[#E3DDD3] rounded-lg px-3 py-2 font-mono tabular-nums">
                        Posisi antrean Anda: #{myHoldIndex + 1} dari {bookHolds.length} pemustaka
                      </p>
                      <button
                        type="button"
                        onClick={() => onCancelHold(myHold.id)}
                        className="w-full px-4 py-2 rounded-lg border border-[#E3DDD3] text-xs font-medium text-[#635B55] hover:text-[#26211E] hover:bg-[#FAF8F5] cursor-pointer"
                      >
                        Batalkan Antrean
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (!activeAccount) {
                          onRequireMemberLogin(
                            `Masuk dengan email Anda untuk mengikuti antrean "${book.title}".`,
                          );
                          return;
                        }
                        onJoinHold(book);
                      }}
                      className="w-full px-5 py-2.5 rounded-lg bg-[#9E4732] text-white text-sm font-medium hover:bg-[#823826] transition-colors cursor-pointer"
                    >
                      {activeAccount
                        ? `Ikut Antrean (${bookHolds.length} Menunggu)`
                        : 'Masuk (Email) untuk Ikut Antrean'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
