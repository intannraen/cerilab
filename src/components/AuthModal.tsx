import { FormEvent, useEffect, useState } from 'react';
import { LibraryAccount } from '../types/library';
import { CeriLibLogo } from './CeriLibLogo';
import { LogOut, Mail, User, X } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  activeMember: LibraryAccount | null;
  promptReason?: string | null;
  onClose: () => void;
  onSubmitEmail: (email: string, nickname?: string) => void;
  onSignOutMember: () => void;
}

export function AuthModal({
  isOpen,
  activeMember,
  promptReason,
  onClose,
  onSubmitEmail,
  onSignOutMember,
}: AuthModalProps) {
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setEmail('');
      setNickname('');
      setErrorMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmed)) {
      setErrorMsg('Masukkan alamat email yang valid (contoh: nama@email.com).');
      return;
    }
    onSubmitEmail(trimmed, nickname.trim() || undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#26211E]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-auth-title"
    >
      <div className="bg-[#FAF8F5] border border-[#E3DDD3] rounded-2xl max-w-md w-full shadow-xl overflow-hidden">
        <div className="px-6 py-4 bg-white border-b border-[#E3DDD3] flex items-center justify-between">
          <CeriLibLogo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela masuk pemustaka"
            className="p-1.5 rounded-lg text-[#635B55] hover:text-[#26211E] hover:bg-[#FAF8F5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <p className="text-[11px] uppercase tracking-widest font-medium text-[#7A2E3A]">
              Layanan Pemustaka CeriLib
            </p>
            <h2
              id="member-auth-title"
              className="font-serif text-xl font-semibold text-[#26211E] mt-1"
            >
              Masuk dengan Alamat Email
            </h2>
            <p className="text-xs text-[#635B55] mt-1 leading-relaxed">
              {promptReason
                ? promptReason
                : 'Masukkan email Anda untuk meminjam e-book, membaca di E-Reader, mengikuti antrean, dan mencatat riwayat peminjaman.'}
            </p>
          </div>

          {activeMember && (
            <div className="bg-white border border-[#E3DDD3] rounded-xl p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] text-[#635B55]">Sesi aktif saat ini</p>
                <p className="text-xs font-semibold text-[#26211E] truncate">
                  {activeMember.name} ({activeMember.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSignOutMember();
                  onClose();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#F5CACA] text-[11px] font-medium text-[#9F2B2B] hover:bg-[#FDF2F2] shrink-0 cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span>Keluar</span>
              </button>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E3DDD3] rounded-xl p-5 space-y-4"
          >
            <div>
              <label
                htmlFor="member-email-input"
                className="block text-xs font-medium text-[#26211E] mb-1.5"
              >
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#635B55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="member-email-input"
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF8F5] border border-[#E3DDD3] rounded-lg text-sm text-[#26211E] focus:outline-none focus:border-[#7A2E3A]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="member-nickname-input"
                className="block text-xs font-medium text-[#26211E] mb-1.5"
              >
                Nama Panggilan <span className="text-[#635B55] font-normal">(Opsional)</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#635B55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="member-nickname-input"
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Jika kosong, diambil dari bagian depan email"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF8F5] border border-[#E3DDD3] rounded-lg text-sm text-[#26211E] focus:outline-none focus:border-[#7A2E3A]"
                />
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="text-xs text-[#9F2B2B] bg-[#FDF2F2] border border-[#F5CACA] rounded-lg px-3 py-2"
              >
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full px-4 py-2.5 rounded-lg bg-[#7A2E3A] text-white text-sm font-medium hover:bg-[#64242E] transition-colors cursor-pointer"
            >
              {activeMember ? 'Ganti ke Email Ini' : 'Masuk Sebagai Pemustaka'}
            </button>

            <div className="pt-2 border-t border-[#EFEAE2] flex items-center justify-between text-[11px] text-[#635B55]">
              <span>Contoh cepat untuk uji coba:</span>
              <button
                type="button"
                onClick={() => {
                  setEmail('intan.nuraeni@email.com');
                  setNickname('Intan Nuraeni');
                  setErrorMsg(null);
                }}
                className="font-medium text-[#7A2E3A] hover:underline cursor-pointer"
              >
                intan.nuraeni@email.com
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
