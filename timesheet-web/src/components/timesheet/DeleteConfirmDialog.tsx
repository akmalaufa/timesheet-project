import { AlertTriangle, Loader2 } from 'lucide-react';
import type { Timesheet } from '../../types';

interface DeleteConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isDeleting: boolean;
  itemToDelete?: Timesheet | null;
}

export const DeleteConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  isDeleting,
  itemToDelete,
}: DeleteConfirmDialogProps) => {
  if (!isOpen || !itemToDelete) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl animate-in fade-in zoom-in-95 duration-150 space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 border border-red-200">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Hapus Catatan Log Kerja?</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tindakan ini permanen dan akan menghapus durasi kerja dari kalkulasi laporan.
            </p>
          </div>
        </div>

        {/* Card ringkasan data yang akan dihapus */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
          <div className="flex justify-between text-slate-500">
            <span>Aktivitas:</span>
            <span className="font-semibold text-slate-900 text-right truncate max-w-[200px]">
              {itemToDelete.activity}
            </span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Proyek:</span>
            <span className="font-medium text-slate-800">
              [{itemToDelete.projectCode}] {itemToDelete.projectName}
            </span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Tanggal & Durasi:</span>
            <span className="font-mono text-slate-800 font-semibold">
              {itemToDelete.workDate} ({itemToDelete.durationMinutes} menit)
            </span>
          </div>
        </div>

        {/* Tombol Aksi */}
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8262C] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#C91D22] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Menghapus...</span>
              </>
            ) : (
              <span>Ya, Hapus Sekarang</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
