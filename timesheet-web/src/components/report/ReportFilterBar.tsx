import { useEffect, useRef, useState } from 'react';
import { Calendar, Briefcase, Users, RotateCcw, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../context';
import { useProjects, useUsers } from '../../hooks';
import type { ReportFilterParams } from '../../types';

interface ReportFilterBarProps {
  filterParams: ReportFilterParams;
  onFilterChange: (newParams: ReportFilterParams) => void;
  isLoading: boolean;
}

const DATE_DEBOUNCE_MS = 300;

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

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Validasi lokal: Tanggal awal tidak boleh lebih besar dari tanggal akhir
  const isDateReversed = Boolean(dateFrom && dateTo && dateFrom > dateTo);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const emitFilterChange = (
    nextDateFrom: string,
    nextDateTo: string,
    nextProjectId: number | '',
    nextUserId: number | '',
    debounceMs = 0
  ) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    if (nextDateFrom && nextDateTo && nextDateFrom > nextDateTo) {
      return;
    }

    const payload: ReportFilterParams = {
      dateFrom: nextDateFrom || undefined,
      dateTo: nextDateTo || undefined,
      projectId: nextProjectId === '' ? undefined : Number(nextProjectId),
      userId: nextUserId === '' ? undefined : Number(nextUserId),
    };

    if (debounceMs > 0) {
      debounceTimerRef.current = setTimeout(() => {
        onFilterChange(payload);
      }, debounceMs);
    } else {
      onFilterChange(payload);
    }
  };

  const handleDateFromChange = (value: string) => {
    setDateFrom(value);
    emitFilterChange(value, dateTo, projectId, userId, DATE_DEBOUNCE_MS);
  };

  const handleDateToChange = (value: string) => {
    setDateTo(value);
    emitFilterChange(dateFrom, value, projectId, userId, DATE_DEBOUNCE_MS);
  };

  const handleProjectChange = (rawValue: string) => {
    const nextProjectId = rawValue === '' ? '' : Number(rawValue);
    setProjectId(nextProjectId);
    emitFilterChange(dateFrom, dateTo, nextProjectId, userId);
  };

  const handleUserChange = (rawValue: string) => {
    const nextUserId = rawValue === '' ? '' : Number(rawValue);
    setUserId(nextUserId);
    emitFilterChange(dateFrom, dateTo, projectId, nextUserId);
  };

  const handleReset = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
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
              onChange={(e) => handleDateFromChange(e.target.value)}
              className="block w-full rounded-lg border border-slate-300 pl-8 pr-2.5 py-1.5 text-xs text-slate-900 focus:border-[#1C5DA7] focus:outline-none focus:ring-1 focus:ring-[#1C5DA7]"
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
              onChange={(e) => handleDateToChange(e.target.value)}
              className="block w-full rounded-lg border border-slate-300 pl-8 pr-2.5 py-1.5 text-xs text-slate-900 focus:border-[#1C5DA7] focus:outline-none focus:ring-1 focus:ring-[#1C5DA7]"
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
              onChange={(e) => handleProjectChange(e.target.value)}
              disabled={isProjectsLoading}
              className="block w-full rounded-lg border border-slate-300 pl-8 pr-6 py-1.5 text-xs text-slate-900 focus:border-[#1C5DA7] focus:outline-none focus:ring-1 focus:ring-[#1C5DA7] bg-white"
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
                onChange={(e) => handleUserChange(e.target.value)}
                disabled={isUsersLoading}
                className="block w-full rounded-lg border border-slate-300 pl-8 pr-6 py-1.5 text-xs text-slate-900 focus:border-[#1C5DA7] focus:outline-none focus:ring-1 focus:ring-[#1C5DA7] bg-white"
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

        {/* Baris Status Sinkronisasi Otomatis & Reset Filter */}
        {(hasActiveFilters || isLoading) && (
          <div className="sm:col-span-2 lg:col-span-4 flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              {isLoading && (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1C5DA7]" />
                  <span>Menyinkronkan laporan dari MongoDB...</span>
                </>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
