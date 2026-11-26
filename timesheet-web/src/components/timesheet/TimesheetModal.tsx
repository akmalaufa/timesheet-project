import { useState, useEffect, type FormEvent } from 'react';
import { X, RefreshCw, AlertCircle, Loader2, Calendar, Clock, Briefcase, FileText } from 'lucide-react';
import { useProjects } from '../../hooks';
import type { Timesheet, TimesheetCreateRequest, TimesheetUpdateRequest } from '../../types';

interface TimesheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  timesheetToEdit?: Timesheet | null;
  onSubmit: (data: TimesheetCreateRequest | TimesheetUpdateRequest) => Promise<void>;
  isSubmitting: boolean;
}

export const TimesheetModal = ({
  isOpen,
  onClose,
  timesheetToEdit,
  onSubmit,
  isSubmitting,
}: TimesheetModalProps) => {
  const { data: projects = [], isLoading: isProjectsLoading, refetch: refetchProjects, isRefetching } = useProjects();

  const isEditMode = !!timesheetToEdit;

  const [projectId, setProjectId] = useState<number | ''>('');
  const [workDate, setWorkDate] = useState<string>('');
  const [activity, setActivity] = useState<string>('');
  const [durationMinutes, setDurationMinutes] = useState<number | ''>('');
  const [notes, setNotes] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Helper untuk mendapatkan format tanggal hari ini (YYYY-MM-DD)
  const getTodayDate = () => new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (isOpen) {
      if (timesheetToEdit) {
        setProjectId(timesheetToEdit.projectId);
        setWorkDate(timesheetToEdit.workDate);
        setActivity(timesheetToEdit.activity);
        setDurationMinutes(timesheetToEdit.durationMinutes);
        setNotes(timesheetToEdit.notes || '');
      } else {
        setProjectId('');
        setWorkDate(getTodayDate());
        setActivity('');
        setDurationMinutes('');
        setNotes('');
      }
      setErrorMsg(null);
    }
  }, [isOpen, timesheetToEdit]);

  if (!isOpen) return null;

  // Format durasi otomatis untuk membantu pengguna (contoh: 90 mnt -> 1 jam 30 menit)
  const formatDurationHelper = (minutes: number | ''): string => {
    if (minutes === '' || minutes <= 0) return '';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `(${m} menit)`;
    if (m === 0) return `(${h} jam)`;
    return `(${h} jam ${m} menit)`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (projectId === '') {
      setErrorMsg('Pilih proyek terlebih dahulu.');
      return;
    }

    if (!workDate) {
      setErrorMsg('Tanggal kerja wajib diisi.');
      return;
    }

    const todayStr = new Date().toLocaleDateString('en-CA');
    if (workDate > todayStr) {
      setErrorMsg('Tanggal kerja tidak boleh di masa depan.');
      return;
    }

    if (!activity.trim()) {
      setErrorMsg('Deskripsi aktivitas wajib diisi.');
      return;
    }

    const duration = Number(durationMinutes);
    if (durationMinutes === '' || durationMinutes === null || durationMinutes === undefined || isNaN(duration) || duration <= 0 || !Number.isInteger(duration)) {
      setErrorMsg('Durasi kerja harus berupa bilangan bulat positif lebih dari 0 menit (contoh: 30, 60, 90).');
      return;
    }

    try {
      await onSubmit({
        projectId: Number(projectId),
        workDate,
        activity: activity.trim(),
        durationMinutes: duration,
        notes: notes.trim() || undefined,
      });
      onClose();
    } catch (err: unknown) {
      const errResp = (err as { response?: { data?: { message?: string } } })?.response?.data;
      let msg = errResp?.message;
      if (msg && (msg.toLowerCase().includes('greater than') || msg.toLowerCase().includes('must be') || msg.toLowerCase().includes('positive'))) {
        msg = 'Durasi kerja harus berupa bilangan bulat positif lebih dari 0 menit.';
      }
      setErrorMsg(msg || 'Gagal menyimpan log timesheet. Silakan coba lagi.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {isEditMode ? 'Ubah Catatan Log Kerja' : 'Tambah Catatan Log Kerja'}
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {isEditMode
                ? 'Perbarui rincian durasi atau aktivitas kerja Anda.'
                : 'Catat aktivitas tugas dan durasi waktu kerja proyek hari ini.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Form dengan noValidate untuk mencegah tooltip bawaan browser berbahasa Inggris */}
        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Input Proyek */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="projectId" className="block text-xs font-semibold text-slate-700">
                Proyek Kerja <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => refetchProjects()}
                disabled={isRefetching || isProjectsLoading}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900 transition-colors"
                title="Refresh daftar proyek jika baru ditambahkan"
              >
                <RefreshCw className={`h-3 w-3 ${isRefetching ? 'animate-spin' : ''}`} />
                <span>Segarkan</span>
              </button>
            </div>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Briefcase className="h-4 w-4" />
              </div>
              <select
                id="projectId"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value === '' ? '' : Number(e.target.value))}
                disabled={isProjectsLoading}
                className="block w-full rounded-lg border border-slate-300 pl-9 pr-8 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 bg-white"
              >
                <option value="">-- Pilih Proyek Terkait --</option>
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    [{proj.code}] {proj.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Grid Tanggal & Durasi */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="workDate" className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Kerja <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Calendar className="h-4 w-4" />
                </div>
                <input
                  id="workDate"
                  type="date"
                  required
                  max={new Date().toLocaleDateString('en-CA')}
                  value={workDate}
                  onChange={(e) => setWorkDate(e.target.value)}
                  className="block w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="durationMinutes" className="block text-xs font-semibold text-slate-700">
                  Durasi (Menit) <span className="text-red-500">*</span>
                </label>
                <span className="text-[11px] font-semibold text-slate-500 font-mono">
                  {formatDurationHelper(durationMinutes)}
                </span>
              </div>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Clock className="h-4 w-4" />
                </div>
                <input
                  id="durationMinutes"
                  type="number"
                  min="1"
                  step="1"
                  required
                  placeholder="Contoh: 90"
                  value={durationMinutes}
                  onChange={(e) =>
                    setDurationMinutes(e.target.value === '' ? '' : parseInt(e.target.value, 10))
                  }
                  className="block w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Input Aktivitas */}
          <div>
            <label htmlFor="activity" className="block text-xs font-semibold text-slate-700 mb-1">
              Rincian Aktivitas <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <FileText className="h-4 w-4" />
              </div>
              <input
                id="activity"
                type="text"
                required
                placeholder="Contoh: Refactoring modul auth & implementasi JWT filter"
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                className="block w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>
          </div>

          {/* Input Catatan (Opsional) */}
          <div>
            <label htmlFor="notes" className="block text-xs font-semibold text-slate-700 mb-1">
              Catatan Tambahan <span className="text-[11px] font-normal text-slate-400">(Opsional)</span>
            </label>
            <textarea
              id="notes"
              rows={3}
              placeholder="Kendala teknis, link pull request, atau catatan untuk reviewer..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="block w-full rounded-lg border border-slate-300 p-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C5DA7] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#154B88] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>{isEditMode ? 'Perbarui Log' : 'Simpan Log'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
