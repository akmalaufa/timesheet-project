import { useState, useEffect, type FormEvent } from 'react';
import { X, FolderKanban, Tag, FileText, AlertCircle, Loader2 } from 'lucide-react';
import type { Project, ProjectCreateRequest, ProjectUpdateRequest } from '../../types';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectToEdit?: Project | null;
  onSubmitCreate: (data: ProjectCreateRequest) => Promise<void>;
  onSubmitUpdate: (id: number, data: ProjectUpdateRequest) => Promise<void>;
  isSubmitting: boolean;
}

export const ProjectModal = ({
  isOpen,
  onClose,
  projectToEdit,
  onSubmitCreate,
  onSubmitUpdate,
  isSubmitting,
}: ProjectModalProps) => {
  const isEditMode = !!projectToEdit;

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (projectToEdit) {
        setCode(projectToEdit.code);
        setName(projectToEdit.name);
      } else {
        setCode('');
        setName('');
      }
      setErrorMsg(null);
    }
  }, [isOpen, projectToEdit]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedCode = code.trim().toUpperCase();
    const trimmedName = name.trim();

    if (!isEditMode && !trimmedCode) {
      setErrorMsg('Kode proyek wajib diisi (contoh: PRJ-EKSAD-001).');
      return;
    }

    if (!trimmedName) {
      setErrorMsg('Nama proyek wajib diisi.');
      return;
    }

    try {
      if (isEditMode && projectToEdit) {
        await onSubmitUpdate(projectToEdit.id, {
          name: trimmedName,
        });
      } else {
        await onSubmitCreate({
          code: trimmedCode,
          name: trimmedName,
        });
      }
      onClose();
    } catch (err: unknown) {
      const errResp = (err as { response?: { data?: { message?: string } } })?.response?.data;
      setErrorMsg(errResp?.message || 'Gagal menyimpan data proyek. Silakan periksa kembali input Anda.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <FolderKanban className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {isEditMode ? 'Ubah Informasi Proyek' : 'Tambah Proyek Baru'}
              </h2>
              <p className="text-[11px] text-slate-500">
                {isEditMode
                  ? 'Perbarui rincian nama proyek kerja.'
                  : 'Daftarkan proyek kerja baru untuk pencatatan timesheet.'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Modal */}
        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Input Kode Proyek */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="code" className="block text-xs font-semibold text-slate-700">
                Kode Proyek {!isEditMode && <span className="text-red-500">*</span>}
              </label>
              {isEditMode && (
                <span className="text-[10px] text-slate-400 italic">Kode unik terkunci (read-only)</span>
              )}
            </div>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Tag className="h-4 w-4" />
              </div>
              <input
                id="code"
                type="text"
                disabled={isEditMode}
                placeholder="Contoh: PRJ-FIN-005"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className={`block w-full rounded-lg border pl-9 pr-3 py-2 text-xs font-mono font-bold transition-colors ${
                  isEditMode
                    ? 'border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed'
                    : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900'
                }`}
              />
            </div>
            {!isEditMode && (
              <p className="text-[10.5px] text-slate-400 mt-1">
                Kode proyek akan distandarisasi otomatis menjadi huruf kapital unik.
              </p>
            )}
          </div>

          {/* Input Nama Proyek */}
          <div>
            <label htmlFor="name" className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Proyek <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <FileText className="h-4 w-4" />
              </div>
              <input
                id="name"
                type="text"
                placeholder="Contoh: Mobile Banking NextGen Platform"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="block w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>
          </div>

          {/* Actions */}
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
                <span>{isEditMode ? 'Simpan Perubahan' : 'Daftarkan Proyek'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
