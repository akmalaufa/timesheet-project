import { useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context';

export const Header = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const getPageTitle = (pathname: string) => {
    if (pathname.startsWith('/timesheets')) return 'Pencatatan Timesheet';
    if (pathname.startsWith('/reports')) return 'Rekapitulasi & Laporan';
    if (pathname.startsWith('/users')) return 'Manajemen Pengguna';
    if (pathname.startsWith('/projects-management')) return 'Manajemen Proyek';
    return 'Dashboard';
  };

  const pageTitle = getPageTitle(location.pathname);

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-6 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <h2 className="text-sm font-semibold text-slate-900">{pageTitle}</h2>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex flex-col text-right">
          <span className="text-xs font-semibold text-slate-900">{user?.name}</span>
          <span className="text-[10px] text-slate-500">{user?.email}</span>
        </div>

        <button
          onClick={logout}
          title="Keluar dari akun"
          className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/60 px-3 py-1.5 text-xs font-semibold text-[#E8262C] shadow-xs hover:bg-[#E8262C] hover:text-white transition-all cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Keluar</span>
        </button>
      </div>
    </header>
  );
};
