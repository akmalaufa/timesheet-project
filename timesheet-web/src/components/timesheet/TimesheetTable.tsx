import { Pencil, Trash2, Lock, AlertTriangle, RefreshCw, Clock, Plus, Calendar } from 'lucide-react';
import { useAuth } from '../../context';
import type { Timesheet } from '../../types';

interface TimesheetTableProps {
  timesheets: Timesheet[];
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  onRetry: () => void;
  onEdit: (timesheet: Timesheet) => void;
  onDelete: (timesheet: Timesheet) => void;
  onAddNew: () => void;
}

export const TimesheetTable = ({
  timesheets,
  isLoading,
  isError,
  error,
  onRetry,
  onEdit,
  onDelete,
  onAddNew,
}: TimesheetTableProps) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  // Helper memformat durasi menit ke format ringkas (contoh: 90 -> 1j 30m)
  const formatDurationBadge = (minutes: number): string => {
    if (minutes < 60) return `${minutes}m`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m === 0 ? `${h}j` : `${h}j ${m}m`;
  };

  // Helper memformat tanggal ISO ke format Indonesia yang rapi (contoh: 2026-11-26 -> 26 Nov 2026)
  const formatDateIndonesia = (dateStr: string): string => {
    try {
      const [year, month, day] = dateStr.split('-');
      const monthNames = [
        'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
        'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
      ];
      const mIdx = parseInt(month, 10) - 1;
      return `${parseInt(day, 10)} ${monthNames[mIdx] || month} ${year}`;
    } catch {
      return dateStr;
    }
  };

  // ==========================================
  // STATE 1: LOADING STATE (Shimmer Skeleton)
  // ==========================================
  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="border-b border-slate-200 bg-slate-50/75 px-6 py-3">
          <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
        </div>
        <div className="divide-y divide-slate-100 p-6 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 py-2 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-slate-100" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-40 bg-slate-200 rounded" />
                  <div className="h-2.5 w-24 bg-slate-100 rounded" />
                </div>
              </div>
              <div className="h-3.5 w-20 bg-slate-200 rounded" />
              <div className="h-3.5 w-28 bg-slate-100 rounded" />
              <div className="h-6 w-16 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==========================================
  // STATE 2: ERROR STATE (Banner & Retry)
  // ==========================================
  if (isError) {
    const errorMsg =
      (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
      'Gagal memuat daftar log timesheet dari server.';

    return (
      <div className="rounded-xl border border-red-200 bg-red-50/50 p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600 mb-3">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-bold text-red-900">Terjadi Kesalahan Jaringan</h3>
        <p className="text-xs text-red-600 mt-1 max-w-sm mx-auto">{errorMsg}</p>
        <button
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-red-700 transition-colors cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Coba Muat Ulang</span>
        </button>
      </div>
    );
  }

  // ==========================================
  // STATE 3: EMPTY STATE (Belum Ada Data)
  // ==========================================
  if (timesheets.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-4 border border-slate-200/60">
          <Clock className="h-7 w-7" />
        </div>
        <h3 className="text-sm font-bold text-slate-900">Belum Ada Catatan Jam Kerja</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
          Riwayat log kerja Anda masih kosong. Catat aktivitas proyek Anda untuk mulai merekam jam kerja.
        </p>
        <div className="mt-5">
          <button
            onClick={onAddNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C5DA7] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#154B88] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Catat Jam Kerja Pertama</span>
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // STATE 4: SUCCESS STATE (High-Density Table)
  // ==========================================
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="px-5 py-3">Tanggal</th>
              <th className="px-5 py-3">Proyek</th>
              {isAdmin && <th className="px-5 py-3">Karyawan</th>}
              <th className="px-5 py-3 min-w-[240px]">Aktivitas & Catatan</th>
              <th className="px-5 py-3 text-center">Durasi</th>
              <th className="px-5 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {timesheets.map((item) => {
              // IDOR GUARD CHECK: Hanya pemilik entri yang boleh mengedit atau menghapus
              const isOwner = item.userId === user?.id;

              return (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/75 transition-colors group"
                >
                  {/* Kolom Tanggal */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2 text-slate-900 font-medium">
                      <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>{formatDateIndonesia(item.workDate)}</span>
                    </div>
                  </td>

                  {/* Kolom Proyek */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-50 text-[#1C5DA7] border border-blue-200 shrink-0">
                        {item.projectCode}
                      </span>
                      <span className="truncate max-w-[180px] font-medium text-slate-900">
                        {item.projectName}
                      </span>
                    </div>
                  </td>

                  {/* Kolom Karyawan - Hanya ditampilkan jika role ADMIN agar dashboard user tidak sempit */}
                  {isAdmin && (
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div>
                        <p className="font-semibold text-slate-900">{item.userName}</p>
                        <p className="text-[10px] text-slate-400">{item.userEmail}</p>
                      </div>
                    </td>
                  )}

                  {/* Kolom Aktivitas & Catatan */}
                  <td className="px-5 py-3.5">
                    <div>
                      <p className="font-medium text-slate-900 leading-snug">{item.activity}</p>
                      {item.notes && (
                        <p className="text-[11px] text-slate-500 mt-0.5 italic line-clamp-1">
                          "{item.notes}"
                        </p>
                      )}
                    </div>
                  </td>

                  {/* Kolom Durasi */}
                  <td className="px-5 py-3.5 whitespace-nowrap text-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold font-mono bg-blue-50 text-[#1C5DA7] border border-blue-200">
                      <Clock className="h-3 w-3 text-[#1C5DA7]" />
                      <span>{formatDurationBadge(item.durationMinutes)}</span>
                      <span className="text-[10px] text-[#1C5DA7]/70 font-normal">({item.durationMinutes}m)</span>
                    </span>
                  </td>

                  {/* Kolom Aksi dengan Proteksi IDOR */}
                  <td className="px-5 py-3.5 whitespace-nowrap text-right">
                    {isOwner ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => onEdit(item)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-[#1C5DA7] transition-colors cursor-pointer"
                          title="Ubah Log Kerja"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => onDelete(item)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-[#E8262C] transition-colors cursor-pointer"
                          title="Hapus Log Kerja"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 border border-slate-200 cursor-help"
                        title="Hanya pemilik entri yang dapat mengubah atau menghapus data ini (IDOR Guard)"
                      >
                        <Lock className="h-2.5 w-2.5 text-slate-400" />
                        <span>Read-Only</span>
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
