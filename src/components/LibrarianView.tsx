import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  BOOK_GENRES,
  Book,
  BookGenre,
  BookInput,
  HoldQueueItem,
  LibrarianTab,
  LoanRecord,
} from '../types/library';
import {
  formatIndonesianDate,
  getDefaultBookCover,
  getLoanTiming,
  LibrarianDemoCredentials,
  readCoverImageFile,
} from '../services/libraryService';
import { BookCover } from './BookCover';
import { CeriLibLogo } from './CeriLibLogo';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ImagePlus,
  KeyRound,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';

interface LibrarianViewProps {
  books: Book[];
  loans: LoanRecord[];
  holds: HoldQueueItem[];
  librarianCreds: LibrarianDemoCredentials;
  initialTab?: LibrarianTab;
  onAddBook: (input: BookInput) => void;
  onUpdateBook: (bookId: string, input: BookInput) => void;
  onDeleteBook: (bookId: string) => void;
  onReturnLoan: (loan: LoanRecord) => void;
  onSimulateOverdue: (loanId: string) => void;
  onUpdateLibrarianCreds: (creds: LibrarianDemoCredentials) => void;
  onResetDemoData: () => void;
  onExitLibrarianMode: () => void;
}

const EMPTY_BOOK_FORM: BookInput = {
  title: '',
  author: '',
  publisher: '',
  publishedYear: 2024,
  genre: 'Fiksi & Sastra',
  ddc: '899.221 3',
  isbn: '',
  pages: 250,
  totalQuota: 3,
  availableQuota: 3,
  isPopular: false,
  synopsis: '',
  chapter1Excerpt: '',
  coverDataUrl: undefined,
};

export function LibrarianView({
  books,
  loans,
  holds,
  librarianCreds,
  initialTab = 'catalog',
  onAddBook,
  onUpdateBook,
  onDeleteBook,
  onReturnLoan,
  onSimulateOverdue,
  onUpdateLibrarianCreds,
  onResetDemoData,
  onExitLibrarianMode,
}: LibrarianViewProps) {
  const [activeTab, setActiveTab] = useState<LibrarianTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState<string>('Semua Genre');

  const [showModal, setShowModal] = useState(false);
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [formState, setFormState] = useState<BookInput>(EMPTY_BOOK_FORM);
  const [coverError, setCoverError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Settings credentials form
  const [nextUsername, setNextUsername] = useState(librarianCreds.username);
  const [nextPassword, setNextPassword] = useState(librarianCreds.password);
  const [credSavedNote, setCredSavedNote] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const metrics = useMemo(() => {
    const now = Date.now();
    const totalQuota = books.reduce((s, b) => s + b.totalQuota, 0);
    const availableQuota = books.reduce((s, b) => s + b.availableQuota, 0);
    const activeLoans = loans.filter((l) => l.status === 'borrowed');
    const overdueCount = activeLoans.filter((l) => getLoanTiming(l, now).isOverdue).length;
    return {
      totalTitles: books.length,
      totalQuota,
      availableQuota,
      activeLoansCount: activeLoans.length,
      overdueCount,
      holdsCount: holds.length,
    };
  }, [books, loans, holds]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books.filter((b) => {
      const matchGenre = genreFilter === 'Semua Genre' || b.genre === genreFilter;
      const matchQuery =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q);
      return matchGenre && matchQuery;
    });
  }, [books, searchQuery, genreFilter]);

  const sortedLoans = useMemo(() => {
    const now = Date.now();
    return [...loans]
      .map((loan) => ({ loan, timing: getLoanTiming(loan, now) }))
      .sort((a, b) => {
        if (a.loan.status !== b.loan.status) {
          return a.loan.status === 'borrowed' ? -1 : 1;
        }
        return (
          new Date(b.loan.borrowedAt).getTime() -
          new Date(a.loan.borrowedAt).getTime()
        );
      });
  }, [loans]);

  const openCreateModal = () => {
    setEditingBookId(null);
    setFormState(EMPTY_BOOK_FORM);
    setCoverError(null);
    setShowModal(true);
  };

  const openEditModal = (book: Book) => {
    setEditingBookId(book.id);
    setFormState({
      title: book.title,
      author: book.author,
      publisher: book.publisher,
      publishedYear: book.publishedYear,
      genre: book.genre,
      ddc: book.ddc,
      isbn: book.isbn,
      pages: book.pages,
      totalQuota: book.totalQuota,
      availableQuota: book.availableQuota,
      isPopular: book.isPopular,
      synopsis: book.synopsis,
      chapter1Excerpt: book.chapter1Excerpt,
      coverDataUrl: book.coverDataUrl,
    });
    setCoverError(null);
    setShowModal(true);
  };

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverError(null);
    try {
      const dataUrl = await readCoverImageFile(file);
      setFormState((prev) => ({ ...prev, coverDataUrl: dataUrl }));
    } catch (err) {
      setCoverError(
        err instanceof Error ? err.message : 'Gagal memproses gambar sampul.',
      );
    }
    e.target.value = '';
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (editingBookId) {
      onUpdateBook(editingBookId, formState);
    } else {
      onAddBook(formState);
    }
    setShowModal(false);
  };

  const handleSaveCreds = (e: FormEvent) => {
    e.preventDefault();
    const u = nextUsername.trim();
    const p = nextPassword;
    if (u.length < 3 || p.length < 4) {
      setCredSavedNote('Username minimal 3 karakter dan password minimal 4 karakter.');
      return;
    }
    onUpdateLibrarianCreds({ username: u, password: p });
    setCredSavedNote(`Kredensial pustakawan diperbarui (${u}).`);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      {/* Dedicated Separated Librarian Header Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E3DDD3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <CeriLibLogo />
            <span className="hidden sm:inline-block h-4 w-[1px] bg-[#E3DDD3]" />
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#7A2E3A]">
              <Shield className="w-3.5 h-3.5" />
              <span>Halaman Pustakawan ({librarianCreds.username})</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onExitLibrarianMode}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E3DDD3] bg-[#FAF8F5] text-xs font-medium text-[#26211E] hover:bg-[#EFEAE2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#7A2E3A]" />
            <span>Keluar Mode Pustakawan</span>
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 space-y-8 flex-1">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E3DDD3] pb-6">
        <div>
          <p className="text-xs uppercase tracking-widest font-medium text-[#7A2E3A] mb-1">
            Panel Administrasi Pustakawan
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#26211E]">
            Manajemen Koleksi & Sirkulasi
          </h1>
          <p className="text-xs text-[#635B55] mt-1">
            Kelola katalog buku, kuota lisensi, sampul editorial/unggah, serta pengawasan peminjaman aktif.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#7A2E3A] text-white text-xs font-medium hover:bg-[#64242E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Buku Baru</span>
        </button>
      </div>

      {/* KPI Metrics Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E3DDD3] rounded-xl p-4">
          <p className="text-xs text-[#635B55]">Judul Koleksi</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-[#26211E] mt-1">
            {metrics.totalTitles}
          </p>
          <p className="text-[11px] font-mono tabular-nums text-[#635B55] mt-0.5">
            {metrics.totalQuota} total kuota lisensi
          </p>
        </div>
        <div className="bg-white border border-[#E3DDD3] rounded-xl p-4">
          <p className="text-xs text-[#635B55]">Lisensi Tersedia</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-[#3F6253] mt-1">
            {metrics.availableQuota}
          </p>
          <p className="text-[11px] text-[#635B55] mt-0.5">Siap dipinjam pemustaka</p>
        </div>
        <div className="bg-white border border-[#E3DDD3] rounded-xl p-4">
          <p className="text-xs text-[#635B55]">Peminjaman Aktif</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-[#7A2E3A] mt-1">
            {metrics.activeLoansCount}
          </p>
          <p className="text-[11px] font-mono tabular-nums text-[#635B55] mt-0.5">
            {metrics.holdsCount} antrean menunggu
          </p>
        </div>
        <div className="bg-white border border-[#E3DDD3] rounded-xl p-4">
          <p className="text-xs text-[#635B55]">Lewat Jatuh Tempo</p>
          <p
            className={`font-mono tabular-nums text-2xl font-semibold mt-1 ${
              metrics.overdueCount > 0 ? 'text-[#9F2B2B]' : 'text-[#26211E]'
            }`}
          >
            {metrics.overdueCount}
          </p>
          <p className="text-[11px] text-[#635B55] mt-0.5">Perlu penyelesaian sirkulasi</p>
        </div>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'catalog', label: `Kelola Katalog (${books.length})` },
            { id: 'circulation', label: `Pantau Peminjaman (${metrics.activeLoansCount} Aktif)` },
            { id: 'settings', label: 'Pengaturan Akun & Data Demo' },
          ] as { id: LibrarianTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-xs font-medium font-mono tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#7A2E3A] text-white'
                : 'bg-white border border-[#E3DDD3] text-[#635B55] hover:text-[#26211E] hover:bg-[#FAF8F5]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Catalog CRUD */}
      {activeTab === 'catalog' && (
        <section className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-[#635B55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul, penulis, atau ISBN..."
                className="w-full pl-10 pr-4 py-2 bg-white border border-[#E3DDD3] rounded-lg text-sm text-[#26211E] focus:outline-none focus:border-[#7A2E3A]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(['Semua Genre', ...BOOK_GENRES] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenreFilter(g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    genreFilter === g
                      ? 'bg-[#7A2E3A] text-white'
                      : 'bg-white border border-[#E3DDD3] text-[#635B55] hover:text-[#26211E]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E3DDD3] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E3DDD3] bg-[#FAF8F5] text-xs font-medium text-[#635B55]">
                    <th className="py-3.5 px-5">Buku</th>
                    <th className="py-3.5 px-4">Genre & DDC</th>
                    <th className="py-3.5 px-4">ISBN</th>
                    <th className="py-3.5 px-4 text-center">Kuota Lisensi</th>
                    <th className="py-3.5 px-4 text-center">Populer</th>
                    <th className="py-3.5 px-5 text-right">Kelola</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAE2] text-sm">
                  {filteredBooks.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-sm text-[#635B55]">
                        Tidak ada buku yang cocok dengan filter pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredBooks.map((book) => (
                      <tr key={book.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3.5">
                            <div className="w-10 shrink-0">
                              <BookCover
                                coverDataUrl={book.coverDataUrl}
                                title={book.title}
                                author={book.author}
                                genre={book.genre}
                                compact
                                className="rounded"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-serif font-semibold text-[#26211E] truncate max-w-[240px]">
                                {book.title}
                              </p>
                              <p className="text-xs text-[#635B55] truncate max-w-[240px]">
                                {book.author} · {book.publisher},{' '}
                                <span className="font-mono tabular-nums">
                                  {book.publishedYear}
                                </span>
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <p className="text-xs font-medium text-[#7A2E3A]">{book.genre}</p>
                          <p className="text-[11px] font-mono tabular-nums text-[#635B55]">
                            DDC {book.ddc}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-[#635B55] whitespace-nowrap">
                          {book.isbn}
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono tabular-nums text-xs whitespace-nowrap">
                          <span
                            className={
                              book.availableQuota > 0
                                ? 'text-[#3F6253] font-semibold'
                                : 'text-[#9F2B2B] font-semibold'
                            }
                          >
                            {book.availableQuota}/{book.totalQuota}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center text-xs whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateBook(book.id, {
                                ...book,
                                isPopular: !book.isPopular,
                              })
                            }
                            className={`px-2.5 py-1 rounded border text-[11px] font-medium cursor-pointer ${
                              book.isPopular
                                ? 'border-[#7A2E3A] bg-[#7A2E3A]/10 text-[#7A2E3A]'
                                : 'border-[#E3DDD3] text-[#635B55] hover:text-[#26211E]'
                            }`}
                          >
                            {book.isPopular ? 'Unggulan' : 'Standar'}
                          </button>
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          {confirmDeleteId === book.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteBook(book.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2.5 py-1 rounded bg-[#9F2B2B] text-white text-xs font-medium hover:bg-[#822020] cursor-pointer"
                              >
                                Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1 rounded border border-[#E3DDD3] text-xs text-[#635B55] cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditModal(book)}
                                aria-label={`Edit ${book.title}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#26211E] hover:bg-[#FAF8F5] cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5 text-[#635B55]" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(book.id)}
                                aria-label={`Hapus ${book.title}`}
                                className="p-1.5 rounded-lg text-[#635B55] hover:text-[#9F2B2B] hover:bg-[#FDF2F2] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: Circulation & Active Loans Monitor */}
      {activeTab === 'circulation' && (
        <section className="bg-white border border-[#E3DDD3] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E3DDD3] bg-[#FAF8F5] text-xs font-medium text-[#635B55]">
                  <th className="py-3.5 px-5">Pemustaka</th>
                  <th className="py-3.5 px-4">Judul Buku</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Pinjam / Tempo</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3.5 px-5 text-right whitespace-nowrap">Aksi Pustakawan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2] text-sm">
                {sortedLoans.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-sm text-[#635B55]">
                      Belum ada catatan sirkulasi peminjaman.
                    </td>
                  </tr>
                ) : (
                  sortedLoans.map(({ loan, timing }) => (
                    <tr key={loan.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                      <td className="py-4 px-5">
                        <p className="font-medium text-[#26211E]">{loan.accountName}</p>
                        <p className="text-[11px] font-mono text-[#635B55]">{loan.accountId}</p>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-serif font-semibold text-[#26211E]">
                          {loan.bookTitle}
                        </p>
                        <p className="text-xs text-[#635B55]">{loan.bookAuthor}</p>
                      </td>
                      <td className="py-4 px-4 font-mono tabular-nums text-xs text-[#635B55] whitespace-nowrap">
                        <div>{formatIndonesianDate(loan.borrowedAt)}</div>
                        <div className="text-[#26211E]">
                          Tempo: {formatIndonesianDate(loan.dueAt)}
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        {loan.status === 'returned' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3F6253]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Selesai</span>
                          </span>
                        ) : timing.isOverdue ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9F2B2B]">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span className="font-mono tabular-nums">
                              Terlambat {timing.daysOverdue} hari
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A2E3A]">
                            <Clock className="w-3.5 h-3.5" />
                            <span className="font-mono tabular-nums">
                              Aktif · {timing.daysRemaining}h lagi
                            </span>
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        {loan.status === 'borrowed' ? (
                          <div className="inline-flex items-center gap-2">
                            {!timing.isOverdue && (
                              <button
                                type="button"
                                onClick={() => onSimulateOverdue(loan.id)}
                                className="px-2.5 py-1.5 rounded-lg border border-[#F5CACA] text-[#9F2B2B] text-xs font-medium hover:bg-[#FDF2F2] cursor-pointer"
                              >
                                Uji Terlambat
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onReturnLoan(loan)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A2E3A] text-white text-xs font-medium hover:bg-[#64242E] cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Selesaikan Pengembalian</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-[#8E847C]">
                            Kembali {formatIndonesianDate(loan.returnedAt)}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: Librarian Credentials & Demo Reset */}
      {activeTab === 'settings' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form
            onSubmit={handleSaveCreds}
            className="bg-white border border-[#E3DDD3] rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-[#7A2E3A]">
              <KeyRound className="w-4 h-4" />
              <h2 className="font-serif text-lg font-semibold text-[#26211E]">
                Kustomisasi Login Pustakawan
              </h2>
            </div>
            <p className="text-xs text-[#635B55] leading-relaxed">
              Ubah username dan password demo pustakawan yang tersimpan di browser ini.
            </p>
            <div>
              <label className="block text-xs font-medium text-[#26211E] mb-1">
                Username Pustakawan
              </label>
              <input
                type="text"
                required
                value={nextUsername}
                onChange={(e) => setNextUsername(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#FAF8F5] border border-[#E3DDD3] rounded-lg text-sm focus:outline-none focus:border-[#7A2E3A]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#26211E] mb-1">
                Password Pustakawan
              </label>
              <input
                type="text"
                required
                value={nextPassword}
                onChange={(e) => setNextPassword(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#FAF8F5] border border-[#E3DDD3] rounded-lg text-sm font-mono focus:outline-none focus:border-[#7A2E3A]"
              />
            </div>
            {credSavedNote && (
              <p className="text-xs text-[#3F6253] font-medium">{credSavedNote}</p>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#7A2E3A] text-white text-xs font-medium hover:bg-[#64242E] cursor-pointer"
            >
              Simpan Kredensial
            </button>
          </form>

          <div className="bg-white border border-[#E3DDD3] rounded-xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h2 className="font-serif text-lg font-semibold text-[#26211E]">
                Pulihkan 14 Koleksi & Data Awal
              </h2>
              <p className="text-xs text-[#635B55] leading-relaxed">
                Mengembalikan daftar 14 buku sungguhan, kuota lisensi awal (24 tersedia dari 34 kuota), antrean, dan catatan peminjaman awal ke kondisi semula.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetDemoData}
              className="self-start inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E3DDD3] bg-[#FAF8F5] text-xs font-medium text-[#26211E] hover:bg-[#EFEAE2] cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5 text-[#7A2E3A]" />
              <span>Reset Data Awal</span>
            </button>
          </div>
        </section>
      )}

      {/* Add / Edit Book Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-[#26211E]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="librarian-book-modal-title"
        >
          <div className="bg-[#FAF8F5] border border-[#E3DDD3] rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-xl">
            <div className="px-6 py-4 bg-white border-b border-[#E3DDD3] flex items-center justify-between sticky top-0 z-10">
              <h2
                id="librarian-book-modal-title"
                className="font-serif text-lg font-semibold text-[#26211E]"
              >
                {editingBookId ? 'Edit Data Koleksi Buku' : 'Tambah Buku Baru ke Katalog'}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Tutup formulir"
                className="p-1.5 rounded-lg text-[#635B55] hover:text-[#26211E] hover:bg-[#FAF8F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-6">
              {/* Cover Upload & Live Preview */}
              <div className="bg-white border border-[#E3DDD3] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-3 max-w-[120px]">
                  <BookCover
                    coverDataUrl={formState.coverDataUrl}
                    title={formState.title || 'Pratinjau Judul'}
                    author={formState.author || 'Penulis'}
                    genre={formState.genre}
                    publisher={formState.publisher}
                    publishedYear={formState.publishedYear}
                    className="rounded-lg"
                  />
                </div>
                <div className="sm:col-span-9 space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-[#26211E]">
                      Sampul Buku (Editorial Default atau Unggah Gambar)
                    </p>
                    <p className="text-[11px] text-[#635B55] mt-0.5">
                      Pilih file gambar (JPG/PNG/WebP) untuk mengganti sampul editorial bawaan, atau kembalikan ke desain editorial default kapan saja.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#FAF8F5] border border-[#E3DDD3] text-xs font-medium text-[#26211E] hover:bg-[#EFEAE2] cursor-pointer">
                      <ImagePlus className="w-4 h-4 text-[#7A2E3A]" />
                      <span>Unggah Gambar Sampul</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        className="sr-only"
                      />
                    </label>
                    {(() => {
                      const defaultCover = getDefaultBookCover(editingBookId);
                      const isModifiedFromDefault =
                        (formState.coverDataUrl || undefined) !== defaultCover;
                      return (
                        <>
                          {isModifiedFromDefault && (
                            <button
                              type="button"
                              onClick={() =>
                                setFormState((prev) => ({
                                  ...prev,
                                  coverDataUrl: defaultCover,
                                }))
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E3DDD3] text-xs font-medium text-[#7A2E3A] hover:bg-[#FAF8F5] cursor-pointer"
                            >
                              <Undo2 className="w-3.5 h-3.5" />
                              <span>Kembali ke Cover Default</span>
                            </button>
                          )}
                          {formState.coverDataUrl && defaultCover && (
                            <button
                              type="button"
                              onClick={() =>
                                setFormState((prev) => ({
                                  ...prev,
                                  coverDataUrl: undefined,
                                }))
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E3DDD3] text-xs font-medium text-[#635B55] hover:text-[#26211E] hover:bg-[#FAF8F5] cursor-pointer"
                            >
                              <span>Gunakan Cover Editorial CSS</span>
                            </button>
                          )}
                        </>
                      );
                    })()}
                  </div>
                  {coverError && (
                    <p className="text-xs text-[#9F2B2B]">{coverError}</p>
                  )}
                </div>
              </div>

              {/* Bibliographic Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#26211E] mb-1">
                    Judul Buku
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.title}
                    onChange={(e) =>
                      setFormState({ ...formState, title: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-white border border-[#E3DDD3] rounded-lg text-sm focus:outline-none focus:border-[#7A2E3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#26211E] mb-1">
                    Penulis
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.author}
                    onChange={(e) =>
                      setFormState({ ...formState, author: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-white border border-[#E3DDD3] rounded-lg text-sm focus:outline-none focus:border-[#7A2E3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#26211E] mb-1">
                    Penerbit
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.publisher}
                    onChange={(e) =>
                      setFormState({ ...formState, publisher: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-white border border-[#E3DDD3] rounded-lg text-sm focus:outline-none focus:border-[#7A2E3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#26211E] mb-1">
                    Genre
                  </label>
                  <select
                    value={formState.genre}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        genre: e.target.value as BookGenre,
                      })
                    }
                    className="w-full px-3.5 py-2 bg-white border border-[#E3DDD3] rounded-lg text-sm focus:outline-none focus:border-[#7A2E3A]"
                  >
                    {BOOK_GENRES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#26211E] mb-1">
                    Tahun Terbit
                  </label>
                  <input
                    type="number"
                    required
                    min={1400}
                    max={2100}
                    value={formState.publishedYear}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        publishedYear: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2 bg-white border border-[#E3DDD3] rounded-lg text-sm font-mono focus:outline-none focus:border-[#7A2E3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#26211E] mb-1">
                    Nomor DDC
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.ddc}
                    onChange={(e) =>
                      setFormState({ ...formState, ddc: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-white border border-[#E3DDD3] rounded-lg text-sm font-mono focus:outline-none focus:border-[#7A2E3A]"
                    placeholder="899.221 3"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#26211E] mb-1">
                    ISBN
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.isbn}
                    onChange={(e) =>
                      setFormState({ ...formState, isbn: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-white border border-[#E3DDD3] rounded-lg text-sm font-mono focus:outline-none focus:border-[#7A2E3A]"
                    placeholder="978-602-000-000-0"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#26211E] mb-1">
                    Jumlah Halaman
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={10000}
                    value={formState.pages}
                    onChange={(e) =>
                      setFormState({ ...formState, pages: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 bg-white border border-[#E3DDD3] rounded-lg text-sm font-mono focus:outline-none focus:border-[#7A2E3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#26211E] mb-1">
                    Total Kuota Lisensi
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={999}
                    value={formState.totalQuota}
                    onChange={(e) => {
                      const nextTotal = Number(e.target.value);
                      setFormState({
                        ...formState,
                        totalQuota: nextTotal,
                        availableQuota: editingBookId
                          ? Math.min(formState.availableQuota, nextTotal)
                          : nextTotal,
                      });
                    }}
                    className="w-full px-3.5 py-2 bg-white border border-[#E3DDD3] rounded-lg text-sm font-mono focus:outline-none focus:border-[#7A2E3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#26211E] mb-1">
                    Lisensi Tersedia
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={formState.totalQuota}
                    value={formState.availableQuota}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        availableQuota: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2 bg-white border border-[#E3DDD3] rounded-lg text-sm font-mono focus:outline-none focus:border-[#7A2E3A]"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#26211E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formState.isPopular}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          isPopular: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#7A2E3A] rounded"
                    />
                    <span>Tampilkan di Buku Unggulan / Populer</span>
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#26211E] mb-1">
                    Sinopsis
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={formState.synopsis}
                    onChange={(e) =>
                      setFormState({ ...formState, synopsis: e.target.value })
                    }
                    className="w-full px-3.5 py-2 bg-white border border-[#E3DDD3] rounded-lg text-sm focus:outline-none focus:border-[#7A2E3A]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#26211E] mb-1">
                    Cuplikan Isi Bab 1 (untuk E-Reader)
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formState.chapter1Excerpt}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        chapter1Excerpt: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 bg-white border border-[#E3DDD3] rounded-lg text-sm focus:outline-none focus:border-[#7A2E3A]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E3DDD3]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#E3DDD3] text-xs font-medium text-[#26211E] hover:bg-[#FAF8F5] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#7A2E3A] text-white text-xs font-medium hover:bg-[#64242E] cursor-pointer"
                >
                  {editingBookId ? 'Simpan Perubahan' : 'Tambahkan Buku'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
