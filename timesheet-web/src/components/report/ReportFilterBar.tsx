import { useState, type FormEvent } from 'react';
import { Calendar, Briefcase, Users, Filter, RotateCcw, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context';
import { useProjects, useUsers } from '../../hooks';
import type { ReportFilterParams } from '../../types';

interface ReportFilterBarProps {
  filterParams: ReportFilterParams;
  onFilterChange: (newParams: ReportFilterParams) => void;
  isLoading: boolean;
}

export const ReportFilterBar = ({
  filterParams,
  onFilterChange,
  isLoading,
}: ReportFilterBarProps) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const { data: projects = [], isLoading: isProjectsLoading } = useProjects();
  const { users, isLoading: isUsersLoading } = useUsers();

  const [dateFrom, setDateFrom] = useState(filterParams.dateFrom || '');
  const [dateTo, setDateTo] = useState(filterParams.dateTo || '');
  const [projectId, setProjectId] = useState<number | ''>(filterParams.projectId || '');
  const [userId, setUserId] = useState<number | ''>(filterParams.userId || '');

  // Validasi lokal: Tanggal awal tidak boleh lebih besar dari tanggal akhir
  const isDateReversed = Boolean(dateFrom && dateTo && dateFrom > dateTo);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isDateReversed) return;

    onFilterChange({
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      projectId: projectId === '' ? undefined : Number(projectId),
      userId: userId === '' ? undefined : Number(userId),
    });
  };

  const handleReset = () => {
    setDateFrom('');
    setDateTo('');
    setProjectId('');
    setUserId('');
    onFilterChange({});
  };

  const hasActiveFilters = Boolean(dateFrom || dateTo || projectId !== '' || userId !== '');

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      {isDateReversed && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 animate-in fade-in duration-150">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>Tanggal awal ({dateFrom}) tidak boleh lebih besar dari tanggal akhir ({dateTo}).</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Filter Tanggal Dari */}
        <div>
          <label htmlFor="dateFrom" className="block text-[11px] font-semibold text-slate-700 mb-1">
            Dari Tanggal
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
            </div>
            <input
              id="dateFrom"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="block w-full rounded-lg border border-slate-300 pl-8 pr-2.5 py-1.5 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>
        </div>

        {/* Filter Tanggal Sampai */}
        <div>
          <label htmlFor="dateTo" className="block text-[11px] font-semibold text-slate-700 mb-1">
            Sampai Tanggal
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
            </div>
            <input
              id="dateTo"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="block w-full rounded-lg border border-slate-300 pl-8 pr-2.5 py-1.5 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>
        </div>

        {/* Filter Proyek */}
        <div>
          <label htmlFor="filterProject" className="block text-[11px] font-semibold text-slate-700 mb-1">
            Proyek
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Briefcase className="h-3.5 w-3.5" />
            </div>
            <select
              id="filterProject"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value === '' ? '' : Number(e.target.value))}
              disabled={isProjectsLoading}
              className="block w-full rounded-lg border border-slate-300 pl-8 pr-6 py-1.5 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 bg-white"
            >
              <option value="">Semua Proyek</option>
              {projects.map((proj) => (
                <option key={proj.id} value={proj.id}>
                  [{proj.code}] {proj.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Karyawan (Khusus Admin) */}
        {isAdmin ? (
          <div>
            <label htmlFor="filterUser" className="block text-[11px] font-semibold text-slate-700 mb-1">
              Karyawan <span className="text-[10px] text-amber-600 font-bold">(Admin)</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Users className="h-3.5 w-3.5" />
              </div>
              <select
                id="filterUser"
                value={userId}
                onChange={(e) => setUserId(e.target.value === '' ? '' : Number(e.target.value))}
                disabled={isUsersLoading}
                className="block w-full rounded-lg border border-slate-300 pl-8 pr-6 py-1.5 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 bg-white"
              >
                <option value="">Semua Karyawan</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Karyawan
            </label>
            <div
              title={`Laporan otomatis dibatasi hanya untuk akun Anda (${user?.email || '-'})`}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 flex items-center gap-2"
            >
              <Users className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{user?.name || 'User'}</span>
            </div>
          </div>
        )}

        {/* Baris Tombol Aksi Filter */}
        <div className="sm:col-span-2 lg:col-span-4 flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filter</span>
            </button>
          )}

          <button
            type="submit"
            disabled={isDateReversed || isLoading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C5DA7] px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#154B88] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Filter className="h-3.5 w-3.5" />
            <span>Terapkan Filter</span>
          </button>
        </div>
      </form>
    </div>
  );
};
