import { useMemo } from 'react';
import {
  ActivityNotification,
  LibraryAccount,
  LoanRecord,
} from '../types/library';
import { formatIndonesianDate } from '../services/libraryService';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Check,
  CheckCheck,
  Clock,
  RotateCcw,
} from 'lucide-react';

interface NotificationsViewProps {
  activeAccount: LibraryAccount | null;
  notifications: ActivityNotification[];
  loans: LoanRecord[];
  onMarkRead: (notificationId: string) => void;
  onMarkAllRead: () => void;
  onReturnLoanByBookId: (bookId: string) => void;
  onOpenMemberAuth: () => void;
}

export function NotificationsView({
  activeAccount,
  notifications,
  loans,
  onMarkRead,
  onMarkAllRead,
  onReturnLoanByBookId,
  onOpenMemberAuth,
}: NotificationsViewProps) {
  const visibleNotifications = useMemo(() => {
    if (!activeAccount) return [];
    return notifications
      .filter(
        (n) =>
          activeAccount.role === 'librarian' ||
          n.accountId === activeAccount.id ||
          n.accountId === 'all',
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [notifications, activeAccount]);

  const activeBorrowedBookIds = useMemo(() => {
    if (!activeAccount) return new Set<string>();
    return new Set(
      loans
        .filter(
          (l) => l.accountId === activeAccount.id && l.status === 'borrowed',
        )
        .map((l) => l.bookId),
    );
  }, [loans, activeAccount]);

  const unreadCount = useMemo(
    () => visibleNotifications.filter((n) => !n.isRead).length,
    [visibleNotifications],
  );

  if (!activeAccount) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-[#E3DDD3] rounded-2xl p-10 text-center space-y-4">
          <Bell className="w-9 h-9 text-[#7A2E3A] mx-auto opacity-85" />
          <h1 className="font-serif text-2xl font-semibold text-[#26211E]">
            Notifikasi & Riwayat Sirkulasi
          </h1>
          <p className="text-sm text-[#635B55] max-w-md mx-auto leading-relaxed">
            Masuk dengan alamat email Anda untuk menerima pengingat jatuh tempo, konfirmasi peminjaman, dan kabar pelepasan antrean e-book.
          </p>
          <button
            type="button"
            onClick={onOpenMemberAuth}
            className="px-5 py-2.5 rounded-lg bg-[#7A2E3A] text-white text-sm font-medium hover:bg-[#64242E] transition-colors cursor-pointer"
          >
            Masuk (Email)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E3DDD3] pb-6">
        <div>
          <p className="text-xs uppercase tracking-widest font-medium text-[#7A2E3A] mb-1">
            Catatan Sirkulasi & Pengingat
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#26211E]">
            Notifikasi & Riwayat Aktivitas
          </h1>
          <p className="text-xs text-[#635B55] mt-1">
            Menampilkan pengingat keterlambatan, konfirmasi peminjaman, antrean, dan pengembalian buku.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E3DDD3] bg-white text-xs font-medium text-[#26211E] hover:bg-[#FAF8F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4 text-[#7A2E3A]" />
            <span>Tandai Semua Dibaca ({unreadCount})</span>
          </button>
        )}
      </div>

      {visibleNotifications.length === 0 ? (
        <div className="bg-white border border-[#E3DDD3] rounded-2xl p-12 text-center space-y-3">
          <Bell className="w-8 h-8 text-[#7A2E3A] mx-auto opacity-80" />
          <h2 className="font-serif text-lg font-semibold text-[#26211E]">
            Belum Ada Riwayat Aktivitas
          </h2>
          <p className="text-sm text-[#635B55] max-w-md mx-auto">
            Setiap peminjaman, antrean lisensi, pengembalian, dan pengingat jatuh tempo akan tercatat secara otomatis di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleNotifications.map((notif) => {
            const isOverdue = notif.type === 'overdue_notice';
            const isReturn = notif.type === 'return';
            const isHold = notif.type === 'hold_joined' || notif.type === 'hold_released';
            const canReturnNow =
              isOverdue &&
              notif.bookId &&
              activeBorrowedBookIds.has(notif.bookId);

            return (
              <div
                key={notif.id}
                className={`bg-white border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  notif.isRead
                    ? 'border-[#E3DDD3]'
                    : isOverdue
                      ? 'border-[#E5B8B8]'
                      : 'border-[#C9BFAF]'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                      isOverdue
                        ? 'bg-[#FDF2F2] border-[#F5CACA] text-[#9F2B2B]'
                        : isReturn
                          ? 'bg-[#EEF3F0] border-[#C9DBD0] text-[#3F6253]'
                          : isHold
                            ? 'bg-[#FAF3ED] border-[#E8D5C5] text-[#9E4732]'
                            : 'bg-[#FAF8F5] border-[#E3DDD3] text-[#7A2E3A]'
                    }`}
                  >
                    {isOverdue ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : isReturn ? (
                      <RotateCcw className="w-4 h-4" />
                    ) : isHold ? (
                      <Clock className="w-4 h-4" />
                    ) : (
                      <BookOpen className="w-4 h-4" />
                    )}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`font-semibold ${
                          isOverdue
                            ? 'text-[#9F2B2B]'
                            : isReturn
                              ? 'text-[#3F6253]'
                              : 'text-[#7A2E3A]'
                        }`}
                      >
                        {notif.title}
                      </span>
                      <span aria-hidden="true" className="text-[#9E948C]">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-[#635B55]">
                        {formatIndonesianDate(notif.createdAt)}
                      </span>
                      {!notif.isRead && (
                        <>
                          <span aria-hidden="true" className="text-[#9E948C]">
                            ·
                          </span>
                          <span className="font-medium text-[#7A2E3A]">Baru</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-[#26211E] leading-relaxed">
                      {notif.message}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {canReturnNow && notif.bookId && (
                    <button
                      type="button"
                      onClick={() => onReturnLoanByBookId(notif.bookId!)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#7A2E3A] text-white text-xs font-medium hover:bg-[#64242E] whitespace-nowrap cursor-pointer"
                    >
                      Kembalikan Buku
                    </button>
                  )}
                  {!notif.isRead && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(notif.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E3DDD3] text-xs font-medium text-[#26211E] hover:bg-[#FAF8F5] whitespace-nowrap cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Tandai Dibaca</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
