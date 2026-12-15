import { FormEvent, useState } from 'react';
import { LibrarianDemoCredentials } from '../services/libraryService';
import { CeriLibLogo } from './CeriLibLogo';
import { ArrowLeft, Eye, EyeOff, KeyRound, Shield } from 'lucide-react';

interface LibrarianLoginViewProps {
  librarianCreds: LibrarianDemoCredentials;
  onLoginSuccess: () => void;
  onBackToPublic: () => void;
}

export function LibrarianLoginView({
  librarianCreds,
  onLoginSuccess,
  onBackToPublic,
}: LibrarianLoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (
      username.trim() === librarianCreds.username &&
      password === librarianCreds.password
    ) {
      onLoginSuccess();
      return;
    }
    setErrorMsg(
      'Username atau password tidak cocok. Periksa kembali kredensial pustakawan Anda.',
    );
  };

  const handleAutoFill = () => {
    setUsername(librarianCreds.username);
    setPassword(librarianCreds.password);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <header className="bg-white border-b border-[#E3DDD3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <CeriLibLogo />
          <button
            type="button"
            onClick={onBackToPublic}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E3DDD3] bg-[#FAF8F5] text-xs font-medium text-[#26211E] hover:bg-[#EFEAE2] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda Pemustaka</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-white border border-[#E3DDD3] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-[#E3DDD3] flex items-center justify-center text-[#7A2E3A]">
              <Shield className="w-5 h-5" />
            </div>
            <p className="text-[11px] uppercase tracking-widest font-medium text-[#7A2E3A] pt-1">
              Portal Administrasi Terpisah
            </p>
            <h1 className="font-serif text-2xl font-semibold text-[#26211E]">
              Masuk Ruang Pustakawan
            </h1>
            <p className="text-xs text-[#635B55] leading-relaxed">
              Halaman ini khusus untuk pengelolaan koleksi buku, sampul editorial, kuota lisensi, dan pengawasan sirkulasi CeriLib.
            </p>
          </div>

          <div className="bg-[#FAF8F5] border border-[#E3DDD3] rounded-xl p-3.5 flex items-center justify-between gap-3">
            <div className="text-xs text-[#635B55]">
              <p className="font-medium text-[#26211E] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#7A2E3A]" />
                <span>Petunjuk Login Demo:</span>
              </p>
              <p className="font-mono mt-1 text-[#26211E]">
                Username: <strong>{librarianCreds.username}</strong> | Password:{' '}
                <strong>{librarianCreds.password}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={handleAutoFill}
              className="px-3 py-1.5 rounded-lg border border-[#E3DDD3] bg-white text-xs font-medium text-[#7A2E3A] hover:bg-[#FAF8F5] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Isi Otomatis
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="librarian-username"
                className="block text-xs font-medium text-[#26211E] mb-1.5"
              >
                Username
              </label>
              <input
                id="librarian-username"
                type="text"
                required
                autoFocus
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="admin"
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E3DDD3] rounded-lg text-sm text-[#26211E] focus:outline-none focus:border-[#7A2E3A]"
              />
            </div>

            <div>
              <label
                htmlFor="librarian-password"
                className="block text-xs font-medium text-[#26211E] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="librarian-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="••••••••"
                  className="w-full pl-3.5 pr-10 py-2.5 bg-[#FAF8F5] border border-[#E3DDD3] rounded-lg text-sm text-[#26211E] focus:outline-none focus:border-[#7A2E3A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Sembunyikan password' : 'Tampilkan password'
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#635B55] hover:text-[#26211E] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="text-xs text-[#9F2B2B] bg-[#FDF2F2] border border-[#F5CACA] rounded-lg px-3.5 py-2.5"
              >
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full px-4 py-2.5 rounded-lg bg-[#7A2E3A] text-white text-sm font-medium hover:bg-[#64242E] transition-colors cursor-pointer"
            >
              Masuk ke Halaman Pustakawan
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
