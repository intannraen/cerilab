/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivePage,
  ActivityNotification,
  Book,
  BookInput,
  HoldQueueItem,
  LibrarianTab,
  LibraryAccount,
  LoanRecord,
} from './types/library';
import {
  createMemberAccountFromEmail,
  createUid,
  formatIndonesianDate,
  getLoanTiming,
  LibrarianDemoCredentials,
  loadActiveMember,
  loadInitialBooks,
  loadInitialHolds,
  loadInitialLoans,
  loadInitialNotifications,
  loadLibrarianAuthState,
  loadLibrarianCredentials,
  resetAllDemoData,
  sanitizeBookInput,
  saveActiveMember,
  saveBooks,
  saveHolds,
  saveLibrarianAuthState,
  saveLibrarianCredentials,
  saveLoans,
  saveNotifications,
} from './services/libraryService';
import { Header } from './components/Header';
import { CatalogView } from './components/CatalogView';
import { BookDetailModal } from './components/BookDetailModal';
import { DigitalReaderModal } from './components/DigitalReaderModal';
import { LoansHistoryView } from './components/LoansHistoryView';
import { NotificationsView } from './components/NotificationsView';
import { LibrarianView } from './components/LibrarianView';
import { LibrarianLoginView } from './components/LibrarianLoginView';
import { AuthModal } from './components/AuthModal';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

interface ToastBanner {
  id: number;
  type: 'success' | 'error';
  message: string;
}

export default function App() {
  const [books, setBooks] = useState<Book[]>(() => loadInitialBooks());
  const [loans, setLoans] = useState<LoanRecord[]>(() => loadInitialLoans());
  const [holds, setHolds] = useState<HoldQueueItem[]>(() => loadInitialHolds());
  const [notifications, setNotifications] = useState<ActivityNotification[]>(() =>
    loadInitialNotifications(),
  );

  const [activeMember, setActiveMember] = useState<LibraryAccount | null>(() =>
    loadActiveMember(),
  );
  const [isLibrarianAuthenticated, setIsLibrarianAuthenticated] = useState<boolean>(
    () => loadLibrarianAuthState(),
  );
  const [librarianCreds, setLibrarianCreds] = useState<LibrarianDemoCredentials>(() =>
    loadLibrarianCredentials(),
  );

  const [activePage, setActivePage] = useState<ActivePage>(() =>
    loadLibrarianAuthState() ? 'librarian' : 'catalog',
  );
  const [librarianTab, setLibrarianTab] = useState<LibrarianTab>('catalog');

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authPromptReason, setAuthPromptReason] = useState<string | null>(null);
  const [pendingBookIdAfterAuth, setPendingBookIdAfterAuth] = useState<string | null>(
    null,
  );

  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [readingBook, setReadingBook] = useState<Book | null>(null);
  const [toast, setToast] = useState<ToastBanner | null>(null);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ id: Date.now(), type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist state slices to localStorage
  useEffect(() => {
    saveBooks(books);
  }, [books]);

  useEffect(() => {
    saveLoans(loans);
  }, [loans]);

  useEffect(() => {
    saveHolds(holds);
  }, [holds]);

  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    saveActiveMember(activeMember);
  }, [activeMember]);

  useEffect(() => {
    saveLibrarianAuthState(isLibrarianAuthenticated);
  }, [isLibrarianAuthenticated]);

  useEffect(() => {
    saveLibrarianCredentials(librarianCreds);
  }, [librarianCreds]);

  // Automatic Overdue Notification Check
  useEffect(() => {
    const now = Date.now();
    const activeOverdueLoans = loans.filter(
      (loan) => loan.status === 'borrowed' && getLoanTiming(loan, now).isOverdue,
    );
    if (activeOverdueLoans.length === 0) return;

    setNotifications((prev) => {
      const additions: ActivityNotification[] = [];
      for (const loan of activeOverdueLoans) {
        const expectedId = `notif-overdue-${loan.id}`;
        const alreadyExists = prev.some(
          (n) =>
            n.id === expectedId ||
            (n.type === 'overdue_notice' &&
              n.accountId === loan.accountId &&
              n.bookId === loan.bookId &&
              !n.isRead),
        );
        if (!alreadyExists) {
          const timing = getLoanTiming(loan, now);
          additions.push({
            id: expectedId,
            accountId: loan.accountId,
            bookId: loan.bookId,
            bookTitle: loan.bookTitle,
            type: 'overdue_notice',
            title: 'Keterlambatan Pengembalian',
            message: `Buku "${loan.bookTitle}" melewati jatuh tempo (${formatIndonesianDate(
              loan.dueAt,
            )}) selama ${timing.daysOverdue} hari. Segera kembalikan untuk melepaskan lisensi bagi pemustaka lain.`,
            createdAt: new Date(now).toISOString(),
            isRead: false,
          });
        }
      }
      if (additions.length === 0) return prev;
      return [...additions, ...prev];
    });
  }, [loans]);

  const selectedBook = useMemo(
    () => books.find((b) => b.id === selectedBookId) ?? null,
    [books, selectedBookId],
  );

  const visibleMemberNotifications = useMemo(() => {
    if (!activeMember) return [];
    return notifications.filter(
      (n) => n.accountId === activeMember.id || n.accountId === 'all',
    );
  }, [notifications, activeMember]);

  const unreadNotificationsCount = useMemo(
    () => visibleMemberNotifications.filter((n) => !n.isRead).length,
    [visibleMemberNotifications],
  );

  const activeLoansCountForMember = useMemo(() => {
    if (!activeMember) return 0;
    return loans.filter(
      (l) => l.accountId === activeMember.id && l.status === 'borrowed',
    ).length;
  }, [loans, activeMember]);

  const unreadOverdueForMember = useMemo(() => {
    if (!activeMember) return [];
    return notifications.filter(
      (n) =>
        !n.isRead &&
        n.type === 'overdue_notice' &&
        n.accountId === activeMember.id,
    );
  }, [notifications, activeMember]);

  // Member Email Auth Handlers
  const openMemberLoginModal = useCallback(
    (reason?: string, pendingBookId?: string) => {
      setAuthPromptReason(reason ?? null);
      setPendingBookIdAfterAuth(pendingBookId ?? null);
      setAuthModalOpen(true);
    },
    [],
  );

  const handleSubmitMemberEmail = (email: string, nickname?: string) => {
    const account = createMemberAccountFromEmail(email, nickname);
    setActiveMember(account);
    showToast('success', `Berhasil masuk sebagai ${account.name} (${account.email}).`);

    if (pendingBookIdAfterAuth) {
      setSelectedBookId(pendingBookIdAfterAuth);
      setPendingBookIdAfterAuth(null);
    }
    setAuthPromptReason(null);
  };

  const handleSignOutMember = () => {
    setActiveMember(null);
    setReadingBook(null);
    if (activePage === 'loans' || activePage === 'notifications') {
      setActivePage('catalog');
    }
    showToast('success', 'Anda telah keluar dari sesi email pemustaka.');
  };

  // Librarian Navigation & Auth Handlers
  const handleOpenLibrarianSection = (tab: LibrarianTab = 'catalog') => {
    setLibrarianTab(tab);
    setActivePage('librarian');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLibrarianLoginSuccess = () => {
    setIsLibrarianAuthenticated(true);
    setActivePage('librarian');
    showToast('success', 'Masuk ke Halaman Pustakawan.');
  };

  const handleExitLibrarianMode = () => {
    setIsLibrarianAuthenticated(false);
    setActivePage('catalog');
    showToast('success', 'Keluar dari Mode Pustakawan.');
  };

  const handleScrollToCatalog = () => {
    setActivePage('catalog');
    window.setTimeout(() => {
      const el = document.getElementById('katalog-genre');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  // Catalog Action Gate (if not signed in by email, prompt login first)
  const handleCatalogBorrowAction = (book: Book) => {
    if (!activeMember) {
      openMemberLoginModal(
        `Silakan masuk dengan alamat email Anda terlebih dahulu untuk meminjam atau mengantre "${book.title}".`,
        book.id,
      );
      return;
    }
    setSelectedBookId(book.id);
  };

  const handleReadBookRequest = (book: Book) => {
    if (!activeMember) {
      openMemberLoginModal(
        `Silakan masuk dengan alamat email Anda terlebih dahulu untuk membaca "${book.title}".`,
        book.id,
      );
      return;
    }
    setReadingBook(book);
  };

  // Circulation Handlers
  const handleBorrowBook = (book: Book, durationDays: number) => {
    if (!activeMember) {
      openMemberLoginModal(
        `Silakan masuk dengan alamat email Anda terlebih dahulu untuk meminjam "${book.title}".`,
        book.id,
      );
      return;
    }

    const existingActiveLoan = loans.find(
      (l) =>
        l.accountId === activeMember.id &&
        l.bookId === book.id &&
        l.status === 'borrowed',
    );
    if (existingActiveLoan) {
      showToast('error', `Anda sedang meminjam "${book.title}".`);
      return;
    }

    const latestBook = books.find((b) => b.id === book.id);
    if (!latestBook || latestBook.availableQuota <= 0) {
      showToast(
        'error',
        `Stok lisensi "${book.title}" sedang habis. Silakan ikut antrean.`,
      );
      return;
    }

    const nowMs = Date.now();
    const borrowedAt = new Date(nowMs).toISOString();
    const dueAt = new Date(nowMs + durationDays * 86400000).toISOString();

    const newLoan: LoanRecord = {
      id: createUid('loan'),
      accountId: activeMember.id,
      accountName: activeMember.name,
      bookId: latestBook.id,
      bookTitle: latestBook.title,
      bookAuthor: latestBook.author,
      bookGenre: latestBook.genre,
      durationDays,
      borrowedAt,
      dueAt,
      returnedAt: null,
      status: 'borrowed',
    };

    const newNotif: ActivityNotification = {
      id: createUid('notif'),
      accountId: activeMember.id,
      bookId: latestBook.id,
      bookTitle: latestBook.title,
      type: 'borrow',
      title: 'Peminjaman Berhasil',
      message: `Anda meminjam "${latestBook.title}" selama ${durationDays} hari (jatuh tempo ${formatIndonesianDate(
        dueAt,
      )}).`,
      createdAt: borrowedAt,
      isRead: false,
    };

    setBooks((prev) =>
      prev.map((b) =>
        b.id === latestBook.id
          ? { ...b, availableQuota: Math.max(0, b.availableQuota - 1) }
          : b,
      ),
    );
    setLoans((prev) => [newLoan, ...prev]);
    setHolds((prev) =>
      prev.filter(
        (h) => !(h.bookId === latestBook.id && h.accountId === activeMember.id),
      ),
    );
    setNotifications((prev) => [newNotif, ...prev]);
    setSelectedBookId(null);
    showToast(
      'success',
      `Berhasil meminjam "${latestBook.title}" selama ${durationDays} hari.`,
    );
  };

  const handleReturnLoan = (loan: LoanRecord) => {
    if (loan.status === 'returned') return;

    const returnedAt = new Date().toISOString();
    const queuedForBook = holds.filter((h) => h.bookId === loan.bookId);

    setLoans((prev) =>
      prev.map((l) =>
        l.id === loan.id ? { ...l, status: 'returned', returnedAt } : l,
      ),
    );

    setBooks((prev) =>
      prev.map((b) =>
        b.id === loan.bookId
          ? {
              ...b,
              availableQuota: Math.min(b.totalQuota, b.availableQuota + 1),
            }
          : b,
      ),
    );

    const returnNotif: ActivityNotification = {
      id: createUid('notif'),
      accountId: loan.accountId,
      bookId: loan.bookId,
      bookTitle: loan.bookTitle,
      type: 'return',
      title: 'Pengembalian Selesai',
      message: `Buku "${loan.bookTitle}" telah dikembalikan oleh ${loan.accountName}. Kuota lisensi dipulihkan.`,
      createdAt: returnedAt,
      isRead: false,
    };

    const nextWaiter = queuedForBook[0];
    const releaseNotif: ActivityNotification | null = nextWaiter
      ? {
          id: createUid('notif'),
          accountId: nextWaiter.accountId,
          bookId: loan.bookId,
          bookTitle: loan.bookTitle,
          type: 'hold_released',
          title: 'Lisensi Antrean Tersedia',
          message: `Salinan e-book "${loan.bookTitle}" kini tersedia kembali untuk ${nextWaiter.accountName} (Antrean #1).`,
          createdAt: returnedAt,
          isRead: false,
        }
      : null;

    setNotifications((prev) => {
      const updatedPrev = prev.map((n) =>
        n.type === 'overdue_notice' &&
        n.accountId === loan.accountId &&
        n.bookId === loan.bookId
          ? { ...n, isRead: true }
          : n,
      );
      return releaseNotif
        ? [releaseNotif, returnNotif, ...updatedPrev]
        : [returnNotif, ...updatedPrev];
    });

    showToast('success', `Buku "${loan.bookTitle}" berhasil dikembalikan.`);
  };

  const handleReturnLoanByBookId = (bookId: string) => {
    if (!activeMember) return;
    const target = loans.find(
      (l) =>
        l.accountId === activeMember.id &&
        l.bookId === bookId &&
        l.status === 'borrowed',
    );
    if (target) {
      handleReturnLoan(target);
    }
  };

  const handleJoinHold = (book: Book) => {
    if (!activeMember) {
      openMemberLoginModal(
        `Masuk dengan email Anda terlebih dahulu untuk mengikuti antrean "${book.title}".`,
        book.id,
      );
      return;
    }

    const alreadyHolding = holds.some(
      (h) => h.bookId === book.id && h.accountId === activeMember.id,
    );
    if (alreadyHolding) {
      showToast('error', `Anda sudah terdaftar dalam antrean "${book.title}".`);
      return;
    }

    const nowIso = new Date().toISOString();
    const newHold: HoldQueueItem = {
      id: createUid('hold'),
      accountId: activeMember.id,
      accountName: activeMember.name,
      bookId: book.id,
      bookTitle: book.title,
      createdAt: nowIso,
    };

    const position = holds.filter((h) => h.bookId === book.id).length + 1;

    const holdNotif: ActivityNotification = {
      id: createUid('notif'),
      accountId: activeMember.id,
      bookId: book.id,
      bookTitle: book.title,
      type: 'hold_joined',
      title: 'Terdaftar di Antrean',
      message: `Anda masuk antrean #${position} untuk e-book "${book.title}".`,
      createdAt: nowIso,
      isRead: false,
    };

    setHolds((prev) => [...prev, newHold]);
    setNotifications((prev) => [holdNotif, ...prev]);
    showToast('success', `Berhasil masuk antrean #${position} untuk "${book.title}".`);
  };

  const handleCancelHold = (holdId: string) => {
    const target = holds.find((h) => h.id === holdId);
    setHolds((prev) => prev.filter((h) => h.id !== holdId));
    if (target) {
      showToast('success', `Antrean untuk "${target.bookTitle}" dibatalkan.`);
    }
  };

  const handleMarkNotificationRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n)),
    );
  };

  const handleMarkAllNotificationsRead = () => {
    const visibleIds = new Set(visibleMemberNotifications.map((n) => n.id));
    setNotifications((prev) =>
      prev.map((n) => (visibleIds.has(n.id) ? { ...n, isRead: true } : n)),
    );
    showToast('success', 'Semua notifikasi ditandai sudah dibaca.');
  };

  // Librarian Handlers
  const handleAddBook = (input: BookInput) => {
    const clean = sanitizeBookInput(input);
    const created: Book = {
      id: createUid('book'),
      ...clean,
    };
    const updateNotif: ActivityNotification = {
      id: createUid('notif'),
      accountId: 'all',
      bookId: created.id,
      bookTitle: created.title,
      type: 'catalog_update',
      title: 'Koleksi Baru Ditambahkan',
      message: `Judul baru "${created.title}" oleh ${created.author} (${created.genre}) kini tersedia di katalog CeriLib.`,
      createdAt: new Date().toISOString(),
      isRead: false,
    };
    setBooks((prev) => [created, ...prev]);
    setNotifications((prev) => [updateNotif, ...prev]);
    showToast('success', `Buku "${created.title}" berhasil ditambahkan.`);
  };

  const handleUpdateBook = (bookId: string, input: BookInput) => {
    const clean = sanitizeBookInput(input);
    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, ...clean } : b)),
    );
    showToast('success', `Perubahan pada "${clean.title}" disimpan.`);
  };

  const handleDeleteBook = (bookId: string) => {
    const target = books.find((b) => b.id === bookId);
    setBooks((prev) => prev.filter((b) => b.id !== bookId));
    setHolds((prev) => prev.filter((h) => h.bookId !== bookId));
    if (selectedBookId === bookId) setSelectedBookId(null);
    if (target) {
      showToast('success', `Judul "${target.title}" dihapus dari katalog.`);
    }
  };

  const handleSimulateOverdue = (loanId: string) => {
    const pastDue = new Date(Date.now() - 2 * 86400000).toISOString();
    setLoans((prev) =>
      prev.map((l) => (l.id === loanId ? { ...l, dueAt: pastDue } : l)),
    );
    showToast(
      'success',
      'Jatuh tempo dimundurkan 2 hari. Notifikasi keterlambatan otomatis dibuat.',
    );
  };

  const handleUpdateLibrarianCreds = (creds: LibrarianDemoCredentials) => {
    setLibrarianCreds(creds);
    showToast('success', 'Kredensial login pustakawan diperbarui.');
  };

  const handleResetDemoData = () => {
    const fresh = resetAllDemoData();
    setBooks(fresh.books);
    setLoans(fresh.loans);
    setHolds(fresh.holds);
    setNotifications(fresh.notifications);
    showToast('success', 'Seluruh data katalog & sirkulasi dikembalikan ke awal.');
  };

  const activeLoanForSelectedBook = useMemo(() => {
    if (!selectedBook || !activeMember) return undefined;
    return loans.find(
      (l) =>
        l.bookId === selectedBook.id &&
        l.accountId === activeMember.id &&
        l.status === 'borrowed',
    );
  }, [loans, selectedBook, activeMember]);

  const holdsForSelectedBook = useMemo(() => {
    if (!selectedBook) return [];
    return holds.filter((h) => h.bookId === selectedBook.id);
  }, [holds, selectedBook]);

  const toastNode = toast && (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 max-w-sm bg-white border rounded-xl px-4 py-3 shadow-lg flex items-center gap-3 text-xs ${
        toast.type === 'error'
          ? 'border-[#F5CACA] text-[#9F2B2B]'
          : 'border-[#E3DDD3] text-[#26211E]'
      }`}
    >
      {toast.type === 'error' ? (
        <AlertTriangle className="w-4 h-4 shrink-0 text-[#9F2B2B]" />
      ) : (
        <CheckCircle2 className="w-4 h-4 shrink-0 text-[#3F6253]" />
      )}
      <span className="flex-1 leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={() => setToast(null)}
        aria-label="Tutup pesan"
        className="text-[#635B55] hover:text-[#26211E] cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );

  // Separated Librarian Portal / Login Flow
  if (activePage === 'librarian') {
    if (!isLibrarianAuthenticated) {
      return (
        <>
          <LibrarianLoginView
            librarianCreds={librarianCreds}
            onLoginSuccess={handleLibrarianLoginSuccess}
            onBackToPublic={() => setActivePage('catalog')}
          />
          {toastNode}
        </>
      );
    }

    return (
      <>
        <LibrarianView
          books={books}
          loans={loans}
          holds={holds}
          librarianCreds={librarianCreds}
          initialTab={librarianTab}
          onAddBook={handleAddBook}
          onUpdateBook={handleUpdateBook}
          onDeleteBook={handleDeleteBook}
          onReturnLoan={handleReturnLoan}
          onSimulateOverdue={handleSimulateOverdue}
          onUpdateLibrarianCreds={handleUpdateLibrarianCreds}
          onResetDemoData={handleResetDemoData}
          onExitLibrarianMode={handleExitLibrarianMode}
        />
        {toastNode}
      </>
    );
  }

  // Public & Member Experience
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#26211E]">
      <Header
        activePage={activePage}
        onSelectPage={setActivePage}
        onScrollToCatalog={handleScrollToCatalog}
        activeMember={activeMember}
        isLibrarianAuthenticated={isLibrarianAuthenticated}
        unreadNotificationsCount={unreadNotificationsCount}
        activeLoansCount={activeLoansCountForMember}
        onOpenMemberAuthModal={() => openMemberLoginModal()}
        onSignOutMember={handleSignOutMember}
        onOpenLibrarianSection={handleOpenLibrarianSection}
        onExitLibrarianMode={handleExitLibrarianMode}
      />

      {activeMember &&
        unreadOverdueForMember.length > 0 &&
        activePage !== 'notifications' && (
          <div className="bg-[#FDF2F2] border-b border-[#F5CACA]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#9F2B2B]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span className="font-medium">
                  Pengingat Otomatis: {activeMember.name} memiliki{' '}
                  <span className="font-mono tabular-nums font-semibold">
                    {unreadOverdueForMember.length}
                  </span>{' '}
                  peminjaman yang melewati batas waktu pengembalian.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('notifications')}
                className="text-xs font-semibold text-[#9F2B2B] underline underline-offset-4 hover:text-[#7A2020] self-start sm:self-auto cursor-pointer"
              >
                Buka Notifikasi
              </button>
            </div>
          </div>
        )}

      <main className="flex-1">
        {activePage === 'catalog' && (
          <CatalogView
            books={books}
            loans={loans}
            holds={holds}
            activeAccount={activeMember}
            onSelectBook={(book) => setSelectedBookId(book.id)}
            onBorrowAction={handleCatalogBorrowAction}
            onReadBook={handleReadBookRequest}
            onOpenMemberAuth={() => openMemberLoginModal()}
          />
        )}

        {activePage === 'loans' && (
          <LoansHistoryView
            activeAccount={activeMember}
            loans={loans}
            holds={holds}
            books={books}
            onReturnBook={handleReturnLoan}
            onCancelHold={handleCancelHold}
            onReadBook={handleReadBookRequest}
            onBrowseCatalog={() => setActivePage('catalog')}
            onOpenMemberAuth={() => openMemberLoginModal()}
          />
        )}

        {activePage === 'notifications' && (
          <NotificationsView
            activeAccount={activeMember}
            notifications={notifications}
            loans={loans}
            onMarkRead={handleMarkNotificationRead}
            onMarkAllRead={handleMarkAllNotificationsRead}
            onReturnLoanByBookId={handleReturnLoanByBookId}
            onOpenMemberAuth={() => openMemberLoginModal()}
          />
        )}
      </main>

      <footer className="border-t border-[#E3DDD3] bg-[#FAF8F5] mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#635B55]">
          <p className="font-serif text-sm text-[#26211E]">
            CeriLib{' '}
            <span className="font-sans text-xs text-[#635B55]">
              · Perpustakaan Digital Umum · Layanan Sirkulasi & Ruang Baca Daring
            </span>
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setActivePage('catalog');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#26211E] cursor-pointer"
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => setActivePage('loans')}
              className="hover:text-[#26211E] cursor-pointer"
            >
              Pinjaman Saya
            </button>
            <button
              type="button"
              onClick={() => handleOpenLibrarianSection('catalog')}
              className="hover:text-[#7A2E3A] cursor-pointer"
            >
              Portal Pustakawan
            </button>
          </div>
        </div>
      </footer>

      <BookDetailModal
        book={selectedBook}
        activeAccount={activeMember}
        activeLoanForBook={activeLoanForSelectedBook}
        bookHolds={holdsForSelectedBook}
        onClose={() => setSelectedBookId(null)}
        onBorrow={handleBorrowBook}
        onJoinHold={handleJoinHold}
        onCancelHold={handleCancelHold}
        onReadBook={(book) => {
          setSelectedBookId(null);
          handleReadBookRequest(book);
        }}
        onRequireMemberLogin={(reason) => {
          const bookId = selectedBook?.id;
          setSelectedBookId(null);
          openMemberLoginModal(reason, bookId);
        }}
      />

      <DigitalReaderModal
        book={readingBook}
        onClose={() => setReadingBook(null)}
      />

      <AuthModal
        isOpen={authModalOpen}
        activeMember={activeMember}
        promptReason={authPromptReason}
        onClose={() => {
          setAuthModalOpen(false);
          setAuthPromptReason(null);
          setPendingBookIdAfterAuth(null);
        }}
        onSubmitEmail={handleSubmitMemberEmail}
        onSignOutMember={handleSignOutMember}
      />

      {toastNode}
    </div>
  );
}
