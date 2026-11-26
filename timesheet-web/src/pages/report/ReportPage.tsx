import { useState } from 'react';
import { Clock } from 'lucide-react';
import { useReport } from '../../hooks';
import { ReportFilterBar, ReportSummaryCards, ReportTable } from '../../components/report';
import type { ReportFilterParams } from '../../types';

export const ReportPage = () => {
  const [filterParams, setFilterParams] = useState<ReportFilterParams>({});

  const { data, isLoading, isError, error, refetch } = useReport(filterParams);

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-slate-900">Rekapitulasi Jam Kerja</h1>
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-mono font-semibold text-slate-700 border border-slate-200">
              <Clock className="h-3 w-3 text-slate-500" />
              {data?.totalEntries || 0} Aktivitas
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Analisis durasi kerja proyek dan ringkasan agregasi waktu karyawan secara komprehensif.
          </p>
        </div>
      </div>

      {/* Filter Bar Dinamis */}
      <ReportFilterBar
        filterParams={filterParams}
        onFilterChange={setFilterParams}
        isLoading={isLoading}
      />

      {/* Kartu Metrik Ringkasan */}
      <ReportSummaryCards
        totalDurationFormatted={data?.totalDurationFormatted}
        totalDurationMinutes={data?.totalDurationMinutes}
        totalEntries={data?.totalEntries}
        isLoading={isLoading}
      />

      {/* Tabel Rincian Data */}
      <ReportTable
        entries={data?.entries || []}
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
      />
    </div>
  );
};
