import { Clock, Timer, FileCheck2 } from 'lucide-react';

interface ReportSummaryCardsProps {
  totalDurationFormatted?: string;
  totalDurationMinutes?: number;
  totalEntries?: number;
  isLoading: boolean;
}

export const ReportSummaryCards = ({
  totalDurationFormatted = '0 menit',
  totalDurationMinutes = 0,
  totalEntries = 0,
  isLoading,
}: ReportSummaryCardsProps) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs animate-pulse">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="h-3 w-24 bg-slate-200 rounded" />
                <div className="h-6 w-32 bg-slate-300 rounded" />
              </div>
              <div className="h-10 w-10 rounded-xl bg-slate-100" />
            </div>
            <div className="mt-3 h-2.5 w-36 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: 'Total Waktu Kerja',
      value: totalDurationFormatted || '0 menit',
      description: 'Format waktu terakumulasi',
      icon: Clock,
      badgeColor: 'bg-[#1C5DA7] text-white shadow-xs',
    },
    {
      title: 'Durasi Eksak',
      value: `${totalDurationMinutes.toLocaleString('id-ID')} mnt`,
      description: 'Total menit kerja terdata',
      icon: Timer,
      badgeColor: 'bg-blue-50 text-[#1C5DA7] border border-blue-200',
    },
    {
      title: 'Aktivitas Tercatat',
      value: `${totalEntries} Entri`,
      description: 'Jumlah log pekerjaan tersimpan',
      icon: FileCheck2,
      badgeColor: 'bg-red-50 text-[#E8262C] border border-red-200',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-slate-300 transition-colors"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500">{card.title}</p>
                <p className="text-lg font-bold text-slate-900 mt-1 tracking-tight">{card.value}</p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-xs ${card.badgeColor}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">{card.description}</p>
          </div>
        );
      })}
    </div>
  );
};
