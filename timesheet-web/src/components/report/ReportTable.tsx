import { Calendar, Clock, AlertTriangle, RefreshCw, FileQuestion } from 'lucide-react';
import type { Timesheet } from '../../types';

interface ReportTableProps {
  entries: Timesheet[];
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  onRetry: () => void;
}

export const ReportTable = ({
  entries,
  isLoading,
  isError,
  error,
  onRetry,
}: ReportTableProps) => {
  const formatDurationBadge = (minutes: number): string => {
    if (minutes < 60) return `${minutes}m`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m === 0 ? `${h}j` : `${h}j ${m}m`;
  };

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

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="border-b border-slate-200 bg-slate-50/75 px-6 py-3">
          <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
        </div>
        <div className="divide-y divide-slate-100 p-6 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 py-2 animate-pulse">
              <div className="h-3.5 w-32 bg-slate-200 rounded" />
              <div className="h-3.5 w-28 bg-slate-100 rounded" />
              <div className="h-3.5 w-40 bg-slate-200 rounded" />
              <div className="h-3.5 w-20 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    const errorMsg =
      (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
      'Gagal memuat rincian laporan dari server.';

    return (
      <div className="rounded-xl border border-red-200 bg-red-50/50 p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600 mb-3">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-bold text-red-900">Gagal Memuat Laporan</h3>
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

  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-4 border border-slate-200/60">
          <FileQuestion className="h-7 w-7" />
        </div>
        <h3 className="text-sm font-bold text-slate-900">Tidak Ada Data Ditemukan</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
          Tidak ada catatan log kerja yang cocok dengan filter yang Anda tentukan. Coba atur ulang tanggal atau pilih proyek lain.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      <div className="border-b border-slate-200 bg-slate-50/80 px-5 py-3 flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
          Rincian Aktivitas ({entries.length} Catatan)
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="px-5 py-3">Tanggal</th>
              <th className="px-5 py-3">Proyek</th>
              <th className="px-5 py-3">Karyawan</th>
              <th className="px-5 py-3 min-w-[240px]">Aktivitas</th>
              <th className="px-5 py-3 text-right">Durasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {entries.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/75 transition-colors">
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <div className="flex items-center gap-2 text-slate-900 font-medium">
                    <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{formatDateIndonesia(item.workDate)}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                      {item.projectCode}
                    </span>
                    <span className="truncate max-w-[180px] font-medium text-slate-900">
                      {item.projectName}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <div>
                    <p className="font-semibold text-slate-900">{item.userName}</p>
                    <p className="text-[10px] text-slate-400">{item.userEmail}</p>
                  </div>
                </td>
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
                <td className="px-5 py-3.5 whitespace-nowrap text-right">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold font-mono bg-slate-100 text-slate-800 border border-slate-200">
                    <Clock className="h-3 w-3 text-slate-500" />
                    <span>{formatDurationBadge(item.durationMinutes)}</span>
                    <span className="text-[10px] text-slate-400 font-normal">({item.durationMinutes}m)</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
