import {
  ActivityNotification,
  Book,
  BookGenre,
  BOOK_GENRES,
  BookInput,
  HoldQueueItem,
  LibraryAccount,
  LoanRecord,
} from '../types/library';
import {
  DEFAULT_BOOK_COVERS,
  INITIAL_BOOKS,
  INITIAL_HOLDS,
  INITIAL_LOANS,
  INITIAL_NOTIFICATIONS,
} from '../data/starterBooks';

const STORAGE_KEYS = {
  books: 'cerilib_v5_books',
  loans: 'cerilib_v3_loans',
  holds: 'cerilib_v3_holds',
  notifications: 'cerilib_v3_notifications',
  memberAccount: 'cerilib_v3_member_account',
  librarianAuth: 'cerilib_v3_librarian_auth',
  librarianCreds: 'cerilib_v3_librarian_creds',
} as const;

export interface LibrarianDemoCredentials {
  username: string;
  password: string;
}

export const DEFAULT_LIBRARIAN_CREDS: LibrarianDemoCredentials = {
  username: 'admin',
  password: 'admin',
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Gagal menyimpan ke localStorage:', err);
  }
}

export function getDefaultBookCover(bookId: string | null | undefined): string | undefined {
  if (!bookId) return undefined;
  return DEFAULT_BOOK_COVERS[bookId];
}

export function loadInitialBooks(): Book[] {
  const stored = safeReadJson<Book[] | null>(STORAGE_KEYS.books, null);
  if (Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  safeWriteJson(STORAGE_KEYS.books, INITIAL_BOOKS);
  return INITIAL_BOOKS;
}

export function saveBooks(books: Book[]): void {
  safeWriteJson(STORAGE_KEYS.books, books);
}

export function loadInitialLoans(): LoanRecord[] {
  const stored = safeReadJson<LoanRecord[] | null>(STORAGE_KEYS.loans, null);
  if (Array.isArray(stored)) {
    return stored;
  }
  safeWriteJson(STORAGE_KEYS.loans, INITIAL_LOANS);
  return INITIAL_LOANS;
}

export function saveLoans(loans: LoanRecord[]): void {
  safeWriteJson(STORAGE_KEYS.loans, loans);
}

export function loadInitialHolds(): HoldQueueItem[] {
  const stored = safeReadJson<HoldQueueItem[] | null>(STORAGE_KEYS.holds, null);
  if (Array.isArray(stored)) {
    return stored;
  }
  safeWriteJson(STORAGE_KEYS.holds, INITIAL_HOLDS);
  return INITIAL_HOLDS;
}

export function saveHolds(holds: HoldQueueItem[]): void {
  safeWriteJson(STORAGE_KEYS.holds, holds);
}

export function loadInitialNotifications(): ActivityNotification[] {
  const stored = safeReadJson<ActivityNotification[] | null>(
    STORAGE_KEYS.notifications,
    null,
  );
  if (Array.isArray(stored)) {
    return stored;
  }
  safeWriteJson(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS);
  return INITIAL_NOTIFICATIONS;
}

export function saveNotifications(notifications: ActivityNotification[]): void {
  safeWriteJson(STORAGE_KEYS.notifications, notifications);
}

/**
 * First visit defaults to null (visitor/unauthenticated) so the visitor sees
 * the public landing page and is prompted to sign in by email when borrowing/reading.
 */
export function loadActiveMember(): LibraryAccount | null {
  const stored = safeReadJson<LibraryAccount | null>(
    STORAGE_KEYS.memberAccount,
    null,
  );
  if (stored && stored.id && stored.email && stored.role === 'member') {
    return stored;
  }
  return null;
}

export function saveActiveMember(account: LibraryAccount | null): void {
  try {
    if (!account) {
      window.localStorage.removeItem(STORAGE_KEYS.memberAccount);
    } else {
      window.localStorage.setItem(
        STORAGE_KEYS.memberAccount,
        JSON.stringify(account),
      );
    }
  } catch (err) {
    console.warn('Gagal menyimpan sesi pemustaka:', err);
  }
}

export function loadLibrarianAuthState(): boolean {
  return safeReadJson<boolean>(STORAGE_KEYS.librarianAuth, false) === true;
}

export function saveLibrarianAuthState(isAuthenticated: boolean): void {
  safeWriteJson(STORAGE_KEYS.librarianAuth, isAuthenticated);
}

export function loadLibrarianCredentials(): LibrarianDemoCredentials {
  const stored = safeReadJson<LibrarianDemoCredentials | null>(
    STORAGE_KEYS.librarianCreds,
    null,
  );
  if (stored && stored.username && stored.password) {
    return stored;
  }
  safeWriteJson(STORAGE_KEYS.librarianCreds, DEFAULT_LIBRARIAN_CREDS);
  return DEFAULT_LIBRARIAN_CREDS;
}

export function saveLibrarianCredentials(creds: LibrarianDemoCredentials): void {
  safeWriteJson(STORAGE_KEYS.librarianCreds, creds);
}

export function createMemberAccountFromEmail(
  rawEmail: string,
  optionalNickname?: string,
): LibraryAccount {
  const email = rawEmail.trim().toLowerCase();
  const localPart = email.split('@')[0] || 'pemustaka';

  const derivedName = localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

  const displayName =
    optionalNickname && optionalNickname.trim().length > 0
      ? optionalNickname.trim().slice(0, 60)
      : derivedName || 'Pemustaka CeriLib';

  // Deterministic 3-digit member code from email so returning with same email preserves identity
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    hash = (hash * 31 + email.charCodeAt(i)) % 900;
  }
  const codeNum = String(100 + hash);

  return {
    id: `email:${email}`,
    name: displayName,
    email,
    memberCode: `CL-2026-${codeNum}`,
    role: 'member',
  };
}

export function resetAllDemoData(): {
  books: Book[];
  loans: LoanRecord[];
  holds: HoldQueueItem[];
  notifications: ActivityNotification[];
} {
  safeWriteJson(STORAGE_KEYS.books, INITIAL_BOOKS);
  safeWriteJson(STORAGE_KEYS.loans, INITIAL_LOANS);
  safeWriteJson(STORAGE_KEYS.holds, INITIAL_HOLDS);
  safeWriteJson(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS);
  return {
    books: INITIAL_BOOKS,
    loans: INITIAL_LOANS,
    holds: INITIAL_HOLDS,
    notifications: INITIAL_NOTIFICATIONS,
  };
}

export function sanitizeBookInput(input: BookInput): BookInput {
  const totalQuota = Math.max(1, Math.min(999, Math.round(Number(input.totalQuota) || 1)));
  const availableQuota = Math.max(
    0,
    Math.min(totalQuota, Math.round(Number(input.availableQuota) ?? totalQuota)),
  );
  const genre: BookGenre = (BOOK_GENRES as readonly string[]).includes(input.genre)
    ? input.genre
    : 'Fiksi & Sastra';

  return {
    title: input.title.trim().slice(0, 160) || 'Judul Buku',
    author: input.author.trim().slice(0, 120) || 'Penulis',
    publisher: input.publisher.trim().slice(0, 120) || 'Penerbit',
    publishedYear: Math.max(
      1400,
      Math.min(2100, Math.round(Number(input.publishedYear) || 2024)),
    ),
    genre,
    ddc: input.ddc.trim().slice(0, 32) || '000',
    isbn: input.isbn.trim().slice(0, 32) || '978-000-000-000-0',
    pages: Math.max(1, Math.min(10000, Math.round(Number(input.pages) || 100))),
    totalQuota,
    availableQuota,
    isPopular: Boolean(input.isPopular),
    synopsis: input.synopsis.trim().slice(0, 2000) || 'Ringkasan buku.',
    chapter1Excerpt:
      input.chapter1Excerpt.trim().slice(0, 8000) ||
      'Cuplikan bacaan Bab 1 belum tersedia.',
    coverDataUrl: input.coverDataUrl || undefined,
  };
}

export function formatIndonesianDate(isoOrDate: string | Date | null | undefined): string {
  if (!isoOrDate) return '—';
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getLoanTiming(loan: LoanRecord, nowMs: number = Date.now()) {
  if (loan.status === 'returned') {
    return {
      isOverdue: false,
      isDueSoon: false,
      daysOverdue: 0,
      daysRemaining: 0,
    };
  }
  const dueMs = new Date(loan.dueAt).getTime();
  const diffMs = dueMs - nowMs;
  if (diffMs < 0) {
    const daysOverdue = Math.max(1, Math.ceil(Math.abs(diffMs) / 86400000));
    return {
      isOverdue: true,
      isDueSoon: false,
      daysOverdue,
      daysRemaining: 0,
    };
  }
  const daysRemaining = Math.max(1, Math.ceil(diffMs / 86400000));
  const isDueSoon = diffMs <= 24 * 60 * 60 * 1000;
  return {
    isOverdue: false,
    isDueSoon,
    daysOverdue: 0,
    daysRemaining,
  };
}

export function createUid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Compresses/resizes an uploaded image file via Canvas to a lightweight JPEG Data URL
 * so localStorage quota remains fast and safe.
 */
export function readCoverImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar (JPG, PNG, WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Hasil pembacaan file kosong.'));
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxWidth = 480;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.round(img.width * scale);
        const targetH = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
