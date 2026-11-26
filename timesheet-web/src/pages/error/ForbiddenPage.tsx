import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldX } from 'lucide-react';

export const ForbiddenPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-800">
      <div className="max-w-md w-full text-center space-y-4">
        {/* Ikon Perisai Minimalis Bersih Tanpa Kotak Bertumpuk */}
        <div className="flex justify-center">
          <ShieldX className="w-16 h-16 text-rose-500 stroke-1" />
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-mono font-bold tracking-widest text-rose-500 uppercase">
            403 &middot; FORBIDDEN
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Akses Ditolak
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
            Akun Anda tidak memiliki hak akses (privilese role) untuk membuka halaman ini. Modul ini hanya diizinkan untuk Administrator.
          </p>
        </div>

        <div className="pt-3">
          <Link
            to="/timesheets"
            className="inline-flex items-center justify-center gap-2 py-2 px-5 bg-[#1C5DA7] hover:bg-[#154B88] text-white font-medium text-xs rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Halaman Aman</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
