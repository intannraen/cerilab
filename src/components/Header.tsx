import { useEffect, useRef, useState } from 'react';
import { ActivePage, LibrarianTab, LibraryAccount } from '../types/library';
import { CeriLibLogo } from './CeriLibLogo';
import {
  ChevronDown,
  LogIn,
  LogOut,
  Mail,
  Shield,
} from 'lucide-react';

interface HeaderProps {
  activePage: ActivePage;
  onSelectPage: (page: ActivePage) => void;
  onScrollToCatalog: () => void;
  activeMember: LibraryAccount | null;
  isLibrarianAuthenticated: boolean;
  unreadNotificationsCount: number;
  activeLoansCount: number;
  onOpenMemberAuthModal: () => void;
  onSignOutMember: () => void;
  onOpenLibrarianSection: (tab?: LibrarianTab) => void;
  onExitLibrarianMode: () => void;
}

export function Header({
  activePage,
  onSelectPage,
  onScrollToCatalog,
  activeMember,
  isLibrarianAuthenticated,
  unreadNotificationsCount,
  activeLoansCount,
  onOpenMemberAuthModal,
  onSignOutMember,
  onOpenLibrarianSection,
  onExitLibrarianMode,
}: HeaderProps) {
  const [librarianMenuOpen, setLibrarianMenuOpen] = useState(false);
  const [memberMenuOpen, setMemberMenuOpen] = useState(false);

  const librarianMenuRef = useRef<HTMLDivElement>(null);
  const memberMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        librarianMenuRef.current &&
        !librarianMenuRef.current.contains(event.target as Node)
      ) {
        setLibrarianMenuOpen(false);
      }
      if (
        memberMenuRef.current &&
        !memberMenuRef.current.contains(event.target as Node)
      ) {
        setMemberMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E3DDD3]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Custom SVG Brand Logo */}
        <button
          type="button"
          onClick={() => {
            onSelectPage('catalog');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2E3A] rounded-md cursor-pointer"
          aria-label="Beranda CeriLib"
        >
          <CeriLibLogo />
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links + Submenu Pustakawan */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => {
              onSelectPage('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activePage === 'catalog'
                ? 'text-[#7A2E3A] font-semibold'
                : 'text-[#635B55] hover:text-[#26211E]'
            }`}
          >
            <span>Beranda</span>
            {activePage === 'catalog' && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#7A2E3A]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onScrollToCatalog}
            className="py-2 whitespace-nowrap shrink-0 text-[#635B55] hover:text-[#26211E] transition-colors cursor-pointer"
          >
            Katalog / Genre
          </button>

          <button
            type="button"
            onClick={() => onSelectPage('loans')}
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activePage === 'loans'
                ? 'text-[#7A2E3A] font-semibold'
                : 'text-[#635B55] hover:text-[#26211E]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <span>Pinjaman Saya</span>
              {activeMember && activeLoansCount > 0 && (
                <span className="font-mono tabular-nums text-xs text-[#7A2E3A]">
                  ({activeLoansCount})
                </span>
              )}
            </span>
            {activePage === 'loans' && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#7A2E3A]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectPage('notifications')}
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activePage === 'notifications'
                ? 'text-[#7A2E3A] font-semibold'
                : 'text-[#635B55] hover:text-[#26211E]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <span>Notifikasi</span>
              {activeMember && unreadNotificationsCount > 0 && (
                <span className="font-mono tabular-nums text-xs text-[#7A2E3A]">
                  ({unreadNotificationsCount})
                </span>
              )}
            </span>
            {activePage === 'notifications' && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#7A2E3A]"
              />
            )}
          </button>

          {/* Menu / Submenu Pustakawan */}
          <div className="relative" ref={librarianMenuRef}>
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={librarianMenuOpen}
              onClick={() => setLibrarianMenuOpen((prev) => !prev)}
              className={`relative py-2 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activePage === 'librarian'
                  ? 'text-[#7A2E3A] font-semibold'
                  : 'text-[#635B55] hover:text-[#26211E]'
              }`}
            >
              <Shield className="w-3.5 h-3.5 text-[#7A2E3A]" />
              <span>Pustakawan</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  librarianMenuOpen ? 'rotate-180' : ''
                }`}
              />
              {activePage === 'librarian' && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#7A2E3A]"
                />
              )}
            </button>

            {librarianMenuOpen && (
              <div
                role="menu"
                className="absolute left-0 mt-2 w-64 bg-white border border-[#E3DDD3] rounded-xl shadow-lg py-1.5 z-40"
              >
                <div className="px-3.5 py-2 border-b border-[#EFEAE2]">
                  <p className="text-[11px] uppercase tracking-wider font-medium text-[#7A2E3A]">
                    Menu Pustakawan
                  </p>
                  <p className="text-[11px] text-[#635B55] mt-0.5">
                    {isLibrarianAuthenticated
                      ? 'Sesi admin aktif (admin)'
                      : 'Login admin untuk kelola koleksi'}
                  </p>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setLibrarianMenuOpen(false);
                    onOpenLibrarianSection('catalog');
                  }}
                  className="w-full text-left px-3.5 py-2.5 text-xs text-[#26211E] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                >
                  <span className="font-medium block">
                    {isLibrarianAuthenticated
                      ? 'Kelola Koleksi & Katalog'
                      : 'Masuk Portal Pustakawan'}
                  </span>
                  <span className="text-[11px] text-[#635B55]">
                    Tambah, edit, hapus buku & unggah sampul
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setLibrarianMenuOpen(false);
                    onOpenLibrarianSection('circulation');
                  }}
                  className="w-full text-left px-3.5 py-2.5 text-xs text-[#26211E] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                >
                  <span className="font-medium block">
                    Pantau Sirkulasi & Pengembalian
                  </span>
                  <span className="text-[11px] text-[#635B55]">
                    Lihat pinjaman aktif & proses kembali
                  </span>
                </button>

                {isLibrarianAuthenticated && (
                  <div className="border-t border-[#EFEAE2] mt-1 pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setLibrarianMenuOpen(false);
                        onExitLibrarianMode();
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#9F2B2B] hover:bg-[#FDF2F2] transition-colors cursor-pointer"
                    >
                      Keluar Mode Pustakawan
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Member Email Account / Sign-in Button */}
        <div className="flex items-center shrink-0" ref={memberMenuRef}>
          {activeMember ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMemberMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#E3DDD3] text-xs font-medium text-[#26211E] hover:bg-[#F3EFE8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 text-[#7A2E3A] shrink-0" />
                <span className="max-w-[160px] truncate">{activeMember.email}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#635B55] shrink-0" />
              </button>

              {memberMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 bg-white border border-[#E3DDD3] rounded-xl shadow-lg py-1.5 z-40"
                >
                  <div className="px-3.5 py-2.5 border-b border-[#EFEAE2]">
                    <p className="text-xs font-semibold text-[#26211E] truncate">
                      {activeMember.name}
                    </p>
                    <p className="text-[11px] text-[#635B55] truncate mt-0.5">
                      {activeMember.email}
                    </p>
                    <p className="text-[10px] font-mono text-[#7A2E3A] mt-1">
                      Kartu: {activeMember.memberCode}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMemberMenuOpen(false);
                      onOpenMemberAuthModal();
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs text-[#26211E] hover:bg-[#FAF8F5] cursor-pointer"
                  >
                    Ganti Email Pemustaka
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMemberMenuOpen(false);
                      onSignOutMember();
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#9F2B2B] hover:bg-[#FDF2F2] flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar / Ganti Email</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenMemberAuthModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7A2E3A] text-white text-xs font-medium hover:bg-[#64242E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>Masuk (Email)</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden border-t border-[#E3DDD3] px-4 py-1.5 flex items-center gap-2 overflow-x-auto"
      >
        <button
          type="button"
          onClick={() => {
            onSelectPage('catalog');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 rounded-md cursor-pointer ${
            activePage === 'catalog'
              ? 'text-[#7A2E3A] bg-[#7A2E3A]/10 font-semibold'
              : 'text-[#635B55]'
          }`}
        >
          Beranda
        </button>
        <button
          type="button"
          onClick={onScrollToCatalog}
          className="px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 rounded-md text-[#635B55] cursor-pointer"
        >
          Katalog / Genre
        </button>
        <button
          type="button"
          onClick={() => onSelectPage('loans')}
          className={`px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 rounded-md cursor-pointer ${
            activePage === 'loans'
              ? 'text-[#7A2E3A] bg-[#7A2E3A]/10 font-semibold'
              : 'text-[#635B55]'
          }`}
        >
          Pinjaman Saya{activeMember && activeLoansCount > 0 ? ` (${activeLoansCount})` : ''}
        </button>
        <button
          type="button"
          onClick={() => onSelectPage('notifications')}
          className={`px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 rounded-md cursor-pointer ${
            activePage === 'notifications'
              ? 'text-[#7A2E3A] bg-[#7A2E3A]/10 font-semibold'
              : 'text-[#635B55]'
          }`}
        >
          Notifikasi{activeMember && unreadNotificationsCount > 0 ? ` (${unreadNotificationsCount})` : ''}
        </button>
        <button
          type="button"
          onClick={() => onOpenLibrarianSection('catalog')}
          className={`px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 rounded-md cursor-pointer ${
            activePage === 'librarian'
              ? 'text-[#7A2E3A] bg-[#7A2E3A]/10 font-semibold'
              : 'text-[#635B55]'
          }`}
        >
          Pustakawan
        </button>
      </nav>
    </header>
  );
}
