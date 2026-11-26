import { useState, useEffect } from 'react';
import { Plus, CheckCircle2, AlertCircle, X, Clock } from 'lucide-react';
import { useTimesheets } from '../../hooks';
import { TimesheetTable, TimesheetModal, DeleteConfirmDialog } from '../../components/timesheet';
import type { Timesheet, TimesheetCreateRequest, TimesheetUpdateRequest } from '../../types';

export const TimesheetPage = () => {
  const {
    timesheets,
    isLoading,
    isError,
    error,
    refetch,
    createTimesheet,
    isCreating,
    updateTimesheet,
    isUpdating,
    deleteTimesheet,
    isDeleting,
  } = useTimesheets();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [timesheetToEdit, setTimesheetToEdit] = useState<Timesheet | null>(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [timesheetToDelete, setTimesheetToDelete] = useState<Timesheet | null>(null);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Auto-dismiss toast setelah 4 detik
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleOpenCreate = () => {
    setTimesheetToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Timesheet) => {
    setTimesheetToEdit(item);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (item: Timesheet) => {
    setTimesheetToDelete(item);
    setIsDeleteDialogOpen(true);
  };

  const handleSaveTimesheet = async (
    data: TimesheetCreateRequest | TimesheetUpdateRequest
  ) => {
    if (timesheetToEdit) {
      await updateTimesheet({ id: timesheetToEdit.id, payload: data as TimesheetUpdateRequest });
      setToast({ type: 'success', message: 'Catatan log kerja berhasil diperbarui.' });
    } else {
      await createTimesheet(data as TimesheetCreateRequest);
      setToast({ type: 'success', message: 'Catatan log kerja berhasil disimpan.' });
    }
  };

  const handleConfirmDelete = async () => {
    if (!timesheetToDelete) return;
    try {
      await deleteTimesheet(timesheetToDelete.id);
      setIsDeleteDialogOpen(false);
      setTimesheetToDelete(null);
      setToast({ type: 'success', message: 'Catatan log kerja berhasil dihapus.' });
    } catch {
      setToast({ type: 'error', message: 'Gagal menghapus log kerja. Silakan coba lagi.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`flex items-center justify-between gap-3 rounded-lg border p-3.5 text-xs shadow-sm animate-in slide-in-from-top-2 duration-150 ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            )}
            <span className="font-medium">{toast.message}</span>
          </div>
          <button
            onClick={() => setToast(null)}
            className="rounded p-1 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-slate-900">Timesheet Harian</h1>
            <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-mono font-semibold text-[#1C5DA7] border border-blue-200">
              <Clock className="h-3 w-3 text-[#1C5DA7]" />
              {timesheets.length} Entri
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Catat durasi jam kerja, kelola riwayat aktivitas, dan pantau log harian proyek Anda.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1C5DA7] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#154B88] transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Log Kerja</span>
        </button>
      </div>

      {/* Tabel Data Utama */}
      <TimesheetTable
        timesheets={timesheets}
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
        onAddNew={handleOpenCreate}
      />

      {/* Modal Form Tambah/Edit */}
      <TimesheetModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setTimesheetToEdit(null);
        }}
        timesheetToEdit={timesheetToEdit}
        onSubmit={handleSaveTimesheet}
        isSubmitting={isCreating || isUpdating}
      />

      {/* Modal Dialog Konfirmasi Hapus */}
      <DeleteConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setTimesheetToDelete(null);
        }}
        itemToDelete={timesheetToDelete}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
};
