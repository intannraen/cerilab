export const BOOK_GENRES = [
  'Fiksi & Sastra',
  'Sejarah & Budaya',
  'Pengembangan Diri',
  'Bisnis & Ekonomi',
  'Teknologi & Sains',
  'Referensi & Pendidikan',
] as const;

export type BookGenre = (typeof BOOK_GENRES)[number];

export interface Book {
  id: string;
  title: string;
  author: string;
  publisher: string;
  publishedYear: number;
  genre: BookGenre;
  ddc: string;
  isbn: string;
  pages: number;
  totalQuota: number;
  availableQuota: number;
  isPopular: boolean;
  synopsis: string;
  chapter1Excerpt: string;
  coverDataUrl?: string;
}

export type BookInput = Omit<Book, 'id'>;

export type AccountRole = 'member' | 'librarian';

export interface LibraryAccount {
  id: string;
  name: string;
  email: string;
  memberCode: string;
  role: AccountRole;
}

export type LoanStatus = 'borrowed' | 'returned';

export interface LoanRecord {
  id: string;
  accountId: string;
  accountName: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  bookGenre: BookGenre;
  durationDays: number;
  borrowedAt: string; // ISO date string
  dueAt: string; // ISO date string
  returnedAt?: string | null;
  status: LoanStatus;
}

export interface HoldQueueItem {
  id: string;
  accountId: string;
  accountName: string;
  bookId: string;
  bookTitle: string;
  createdAt: string; // ISO date string
}

export type ActivityType =
  | 'borrow'
  | 'return'
  | 'hold_joined'
  | 'hold_released'
  | 'overdue_notice'
  | 'catalog_update';

export interface ActivityNotification {
  id: string;
  accountId: string | 'all';
  bookId?: string;
  bookTitle?: string;
  type: ActivityType;
  title: string;
  message: string;
  createdAt: string; // ISO date string
  isRead: boolean;
}

export type ActivePage = 'catalog' | 'loans' | 'notifications' | 'librarian';
export type LibrarianTab = 'catalog' | 'circulation' | 'settings';
export type ReaderTheme = 'light' | 'cream' | 'dark';
export type ReaderFontSize = 'sm' | 'md' | 'lg' | 'xl';
