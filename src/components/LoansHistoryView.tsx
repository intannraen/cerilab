import { useMemo, useState } from 'react';
import {
  Book,
  HoldQueueItem,
  LibraryAccount,
  LoanRecord,
} from '../types/library';
import {
  formatIndonesianDate,
  getLoanTiming,
} from '../services/libraryService';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  RotateCcw,
} from 'lucide-react';

interface LoansHistoryViewProps {
  activeAccount: LibraryAccount | null;
  loans: LoanRecord[];
  holds: HoldQueueItem[];
  books: Book[];
  onReturnBook: (loan: LoanRecord) => void;
  onCancelHold: (holdId: string) => void;
  onReadBook: (book: Book) => void;
  onBrowseCatalog: () => void;
  onOpenMemberAuth: () => void;
}

type LoanFilter = 'all' | 'borrowed' | 'overdue' | 'returned';

export function LoansHistoryView({
  activeAccount,
  loans,
  holds,
  books,
  onReturnBook,
  onCancelHold,
  onReadBook,
  onBrowseCatalog,
  onOpenMemberAuth,
}: LoansHistoryViewProps) {
  const [filter, setFilter] = useState<LoanFilter>('all');

  const booksById = useMemo(() => {
    const map = new Map<string, Book>();
    for (const b of books) map.set(b.id, b);
    return map;
  }, [books]);

  const myLoans = useMemo(() => {
    if (!activeAccount) return [];
    const now = Date.now();
    return loans
      .filter((l) => l.accountId === activeAccount.id)
      .map((loan) => ({ loan, timing: getLoanTiming(loan, now) }))
      .sort(
        (a, b) =>
          new Date(b.loan.borrowedAt).getTime() -
          new Date(a.loan.borrowedAt).getTime(),
      );
  }, [loans, activeAccount]);

  const myHolds = useMemo(() => {
    if (!activeAccount) return [];
    return holds
      .filter((h) => h.accountId === activeAccount.id)
      .map((hold) => {
        const allBookHolds = holds.filter((x) => x.bookId === hold.bookId);
        const position = allBookHolds.findIndex((x) => x.id === hold.id) + 1;
        return {
          hold,
          position,
          totalQueue: allBookHolds.length,
        };
      });
  }, [holds, activeAccount]);

  const counts = useMemo(() => {
    let borrowed = 0;
    let overdue = 0;
    let returned = 0;
    for (const item of myLoans) {
      if (item.loan.status === 'returned') {
        returned++;
      } else {
        borrowed++;
        if (item.timing.isOverdue) overdue++;
      }
    }
    return { all: myLoans.length, borrowed, overdue, returned };
  }, [myLoans]);

  const filtered = useMemo(() => {
    return myLoans.filter(({ loan, timing }) => {
      if (filter === 'borrowed') return loan.status === 'borrowed';
      if (filter === 'overdue') return loan.status === 'borrowed' && timing.isOverdue;
      if (filter === 'returned') return loan.status === 'returned';
      return true;
    });
  }, [myLoans, filter]);

  if (!activeAccount) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-[#E3DDD3] rounded-2xl p-10 text-center space-y-4">
          <BookOpen className="w-9 h-9 text-[#7A2E3A] mx-auto opacity-85" />
          <h1 className="font-serif text-2xl font-semibold text-[#26211E]">
            Pinjaman Saya
          </h1>
          <p className="text-sm text-[#635B55] max-w-md mx-auto leading-relaxed">
            Masuk dengan alamat email Anda untuk melihat e-book yang sedang dipinjam, sisa masa pinjam, antrean, serta membaca atau mengembalikan buku.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenMemberAuth}
              className="px-5 py-2.5 rounded-lg bg-[#7A2E3A] text-white text-sm font-medium hover:bg-[#64242E] transition-colors cursor-pointer"
            >
              Masuk (Email)
            </button>
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="px-5 py-2.5 rounded-lg border border-[#E3DDD3] bg-[#FAF8F5] text-sm font-medium text-[#26211E] hover:bg-[#EFEAE2] transition-colors cursor-pointer"
            >
              Lihat Katalog Buku
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E3DDD3] pb-6">
        <div>
          <p className="text-xs uppercase tracking-widest font-medium text-[#7A2E3A] mb-1">
            Kartu Pemustaka · <span className="font-mono">{activeAccount.memberCode}</span>
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#26211E]">
            Pinjaman Saya & Antrean
          </h1>
          <p className="text-xs text-[#635B55] mt-1">
            Pemustaka aktif: <strong className="text-[#26211E]">{activeAccount.name}</strong> ({activeAccount.email})
          </p>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div>
            <span className="text-xs text-[#635B55] block">Dipinjam</span>
            <span className="font-mono tabular-nums text-lg font-semibold text-[#7A2E3A]">
              {counts.borrowed}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#635B55] block">Terlambat</span>
            <span
              className={`font-mono tabular-nums text-lg font-semibold ${
                counts.overdue > 0 ? 'text-[#9F2B2B]' : 'text-[#26211E]'
              }`}
            >
              {counts.overdue}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#635B55] block">Antrean</span>
            <span className="font-mono tabular-nums text-lg font-semibold text-[#9E4732]">
              {myHolds.length}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#635B55] block">Dikembalikan</span>
            <span className="font-mono tabular-nums text-lg font-semibold text-[#3F6253]">
              {counts.returned}
            </span>
          </div>
        </div>
      </div>

      {/* Hold Queue Section if user is waiting for out-of-stock books */}
      {myHolds.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-serif text-lg font-semibold text-[#26211E]">
            Daftar Antrean (Hold)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myHolds.map(({ hold, position, totalQueue }) => (
              <div
                key={hold.id}
                className="bg-white border border-[#E3DDD3] rounded-xl p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-serif text-base font-semibold text-[#26211E]">
                    {hold.bookTitle}
                  </p>
                  <p className="text-xs text-[#635B55] font-mono tabular-nums mt-0.5">
                    Posisi antrean #{position} dari {totalQueue} · Masuk antrean{' '}
                    {formatIndonesianDate(hold.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onCancelHold(hold.id)}
                  className="px-3 py-1.5 rounded-lg border border-[#E3DDD3] text-xs font-medium text-[#635B55] hover:text-[#26211E] hover:bg-[#FAF8F5] shrink-0 cursor-pointer"
                >
                  Batalkan
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `Semua (${counts.all})` },
            { id: 'borrowed', label: `Sedang Dipinjam (${counts.borrowed})` },
            { id: 'overdue', label: `Terlambat (${counts.overdue})` },
            { id: 'returned', label: `Dikembalikan (${counts.returned})` },
          ] as { id: LoanFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium font-mono tabular-nums whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              filter === tab.id
                ? 'bg-[#7A2E3A] text-white'
                : 'bg-white border border-[#E3DDD3] text-[#635B55] hover:text-[#26211E] hover:bg-[#F3EFE8]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loans Table */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E3DDD3] rounded-2xl p-12 text-center space-y-3">
          <BookOpen className="w-8 h-8 text-[#7A2E3A] mx-auto opacity-80" />
          <h2 className="font-serif text-lg font-semibold text-[#26211E]">
            Belum Ada Catatan Peminjaman
          </h2>
          <p className="text-sm text-[#635B55] max-w-md mx-auto">
            {filter === 'all'
              ? 'Akun ini belum memiliki riwayat peminjaman. Telusuri katalog untuk meminjam e-book pertama Anda.'
              : 'Tidak ada catatan peminjaman pada kategori filter ini.'}
          </p>
          {filter === 'all' ? (
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="mt-2 px-5 py-2.5 rounded-lg bg-[#7A2E3A] text-white text-sm font-medium hover:bg-[#64242E] transition-colors cursor-pointer"
            >
              Jelajahi Katalog
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-2 px-4 py-2 rounded-lg border border-[#E3DDD3] text-xs font-medium text-[#26211E] hover:bg-[#FAF8F5] cursor-pointer"
            >
              Tampilkan Semua
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white border border-[#E3DDD3] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E3DDD3] bg-[#FAF8F5] text-xs font-medium text-[#635B55]">
                  <th className="py-3.5 px-5">Judul E-Book</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Tanggal Pinjam</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Jatuh Tempo</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3.5 px-5 text-right whitespace-nowrap">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2] text-sm">
                {filtered.map(({ loan, timing }) => {
                  const book = booksById.get(loan.bookId);
                  return (
                    <tr key={loan.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                      <td className="py-4 px-5">
                        <p className="font-serif font-semibold text-[#26211E]">
                          {loan.bookTitle}
                        </p>
                        <p className="text-xs text-[#635B55] mt-0.5">
                          {loan.bookAuthor} · {loan.bookGenre}
                        </p>
                      </td>
                      <td className="py-4 px-4 font-mono tabular-nums text-xs text-[#635B55] whitespace-nowrap">
                        {formatIndonesianDate(loan.borrowedAt)}
                      </td>
                      <td className="py-4 px-4 font-mono tabular-nums text-xs text-[#26211E] whitespace-nowrap">
                        {formatIndonesianDate(loan.dueAt)}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        {loan.status === 'returned' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3F6253]">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              Dikembalikan ({formatIndonesianDate(loan.returnedAt)})
                            </span>
                          </span>
                        ) : timing.isOverdue ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9F2B2B]">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span className="font-mono tabular-nums">
                              Terlambat {timing.daysOverdue} hari
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A2E3A]">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span className="font-mono tabular-nums">
                              Dipinjam · Sisa {timing.daysRemaining} hari
                            </span>
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        {loan.status === 'borrowed' ? (
                          <div className="inline-flex items-center gap-2">
                            {book && (
                              <button
                                type="button"
                                onClick={() => onReadBook(book)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E3DDD3] text-xs font-medium text-[#26211E] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                              >
                                <BookOpen className="w-3.5 h-3.5 text-[#7A2E3A]" />
                                <span>Baca Buku</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onReturnBook(loan)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A2E3A] text-white text-xs font-medium hover:bg-[#64242E] transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Kembalikan Buku</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-[#8E847C]">Selesai</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
