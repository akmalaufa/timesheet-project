import { NavLink } from 'react-router-dom';
import { Clock, BarChart3, Users, ChevronLeft, ChevronRight, FolderKanban } from 'lucide-react';
import { useAuth } from '../../context';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export const Sidebar = ({ isCollapsed, onToggle }: SidebarProps) => {
  const { user } = useAuth();

  const navItems = [
    {
      to: '/timesheets',
      label: 'Timesheets',
      icon: Clock,
    },
    {
      to: '/reports',
      label: 'Laporan Rekap',
      icon: BarChart3,
    },
  ];

  if (user?.role === 'ADMIN') {
    navItems.push({
      to: '/users',
      label: 'Manajemen User',
      icon: Users,
    });
    navItems.push({
      to: '/projects-management',
      label: 'Manajemen Proyek',
      icon: FolderKanban,
    });
  }

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 flex flex-col border-r border-slate-200 bg-white transition-all duration-300 ease-in-out ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header dengan Tombol Toggle Terintegrasi di Dalamnya */}
      {isCollapsed ? (
        <div className="flex h-16 flex-col items-center justify-center border-b border-slate-200 px-1 py-1 group relative">
          <button
            onClick={onToggle}
            title="Klik untuk Perluas Menu Sidebar"
            className="flex flex-col items-center justify-center w-full rounded-lg py-1 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white p-1 border border-slate-100 shadow-xs">
              <img
                src="/logo_eksad.png"
                alt="EKSAD"
                className="h-6 w-6 object-contain"
              />
            </div>
            <span className="text-[9px] font-bold tracking-tight text-slate-900 leading-tight mt-0.5">
              EKSAD
            </span>
            <span className="text-[7.5px] font-medium text-slate-400 leading-none">
              Timesheet
            </span>
          </button>
          {/* Tombol Panah Buka Kecil */}
          <button
            onClick={onToggle}
            title="Perluas Sidebar"
            className="absolute -right-3 top-5 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-xs hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white p-1 border border-slate-100 shadow-xs">
              <img
                src="/logo_eksad.png"
                alt="EKSAD"
                className="h-8 w-8 object-contain"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-semibold tracking-tight text-slate-900 truncate">
                EKSAD Timesheet
              </h1>
              <p className="text-[10px] font-medium text-slate-400 truncate">Enterprise Portal</p>
            </div>
          </div>
          {/* Tombol Tutup/Kecilkan Sidebar Terpasang di Dalam Brand Header */}
          <button
            onClick={onToggle}
            title="Kecilkan Menu Sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-2.5 py-4">
        {!isCollapsed && (
          <div className="mb-2 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Menu Utama
          </div>
        )}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={isCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex items-center rounded-lg text-xs font-medium transition-colors ${
                    isCollapsed
                      ? 'h-10 w-10 mx-auto justify-center'
                      : 'gap-3 px-3 py-2.5'
                  } ${
                    isActive
                      ? 'bg-[#1C5DA7] text-white shadow-xs font-semibold'
                      : 'text-slate-600 hover:bg-blue-50 hover:text-[#1C5DA7]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-[#1C5DA7]'
                      }`}
                    />
                    {!isCollapsed && <span>{item.label}</span>}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Footer Card */}
      <div className="border-t border-slate-200 p-2.5">
        {isCollapsed ? (
          <div className="flex justify-center py-1">
            <div
              title={`${user?.name || 'User'} (${user?.email || '-'}) - ${user?.role || 'USER'}`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-[#1C5DA7] border border-blue-200 shadow-2xs cursor-help hover:ring-2 hover:ring-blue-400 transition-all"
            >
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 rounded-lg bg-slate-50 p-2.5 border border-slate-200/60">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-[#1C5DA7] border border-blue-200">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900">{user?.name || 'User'}</p>
              <p className="truncate text-[10px] text-slate-500">{user?.email || '-'}</p>
            </div>
            <span
              className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wider ${
                user?.role === 'ADMIN'
                  ? 'bg-red-50 text-[#E8262C] border border-red-200'
                  : 'bg-blue-50 text-[#1C5DA7] border border-blue-200'
              }`}
            >
              {user?.role || 'USER'}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
};
