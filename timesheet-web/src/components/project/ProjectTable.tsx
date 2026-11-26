import { useState } from 'react';
import { Pencil, Trash2, AlertTriangle, RefreshCw, FolderKanban, Plus, CheckCircle2, XCircle } from 'lucide-react';
import type { Project } from '../../types';

interface ProjectTableProps {
  projects: Project[];
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  onRetry: () => void;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
  onToggleStatus: (project: Project) => Promise<void>;
  onAddNew: () => void;
}

export const ProjectTable = ({
  projects,
  isLoading,
  isError,
  error,
  onRetry,
  onEdit,
  onDelete,
  onToggleStatus,
  onAddNew,
}: ProjectTableProps) => {
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const handleToggle = async (item: Project) => {
    setTogglingId(item.id);
    try {
      await onToggleStatus(item);
    } finally {
      setTogglingId(null);
    }
  };

  // State 1: Loading Skeleton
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
                <div className="h-9 w-9 rounded-lg bg-slate-200" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-48 bg-slate-200 rounded" />
                  <div className="h-2.5 w-24 bg-slate-100 rounded" />
                </div>
              </div>
              <div className="h-6 w-16 bg-slate-100 rounded" />
              <div className="h-6 w-11 bg-slate-200 rounded-full" />
              <div className="h-7 w-7 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // State 2: Error
  if (isError) {
    const errorMsg =
      (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
      'Gagal memuat daftar master proyek dari server.';

    return (
      <div className="rounded-xl border border-red-200 bg-red-50/50 p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600 mb-3">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-bold text-red-900">Gagal Memuat Data Proyek</h3>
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

  // State 3: Empty State
  if (projects.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-4 border border-slate-200/60">
          <FolderKanban className="h-7 w-7" />
        </div>
        <h3 className="text-sm font-bold text-slate-900">Belum Ada Proyek Terdaftar</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
          Belum ada master proyek kerja di sistem. Tambahkan proyek pertama untuk mulai membuka opsi pencatatan timesheet karyawan.
        </p>
        <div className="mt-5">
          <button
            onClick={onAddNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C5DA7] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#154B88] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Proyek Pertama</span>
          </button>
        </div>
      </div>
    );
  }

  // State 4: Success High-Density Table
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="px-5 py-3">Kode Proyek</th>
              <th className="px-5 py-3 min-w-[260px]">Nama Proyek</th>
              <th className="px-5 py-3 text-center">Status Akses</th>
              <th className="px-5 py-3 text-center">Aktif / Nonaktif</th>
              <th className="px-5 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {projects.map((item) => {
              const isToggling = togglingId === item.id;

              return (
                <tr key={item.id} className="hover:bg-slate-50/75 transition-colors group">
                  {/* Kolom Kode Proyek */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span className="inline-block px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-blue-50 text-[#1C5DA7] border border-blue-200">
                      {item.code}
                    </span>
                  </td>

                  {/* Kolom Nama Proyek */}
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900 leading-snug">{item.name}</p>
                  </td>

                  {/* Kolom Status Akses Badge */}
                  <td className="px-5 py-3.5 whitespace-nowrap text-center">
                    {item.active ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#1C5DA7] border border-blue-200">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Aktif (Tampil di Timesheet)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-[#E8262C] border border-red-200">
                        <XCircle className="h-3 w-3" />
                        <span>Nonaktif (Disembunyikan)</span>
                      </span>
                    )}
                  </td>

                  {/* Kolom Switch Toggle Status Aktif */}
                  <td className="px-5 py-3.5 whitespace-nowrap text-center">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.active}
                      disabled={isToggling}
                      onClick={() => handleToggle(item)}
                      title={
                        item.active
                          ? 'Klik untuk menonaktifkan proyek ini'
                          : 'Klik untuk mengaktifkan kembali proyek ini'
                      }
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#1C5DA7] focus:ring-offset-2 disabled:opacity-50 ${
                        item.active ? 'bg-[#1C5DA7]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                          item.active ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </td>

                  {/* Kolom Aksi Ubah & Hapus */}
                  <td className="px-5 py-3.5 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => onEdit(item)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-[#1C5DA7] transition-colors cursor-pointer"
                        title="Ubah Nama Proyek"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => onDelete(item)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#E8262C] transition-colors cursor-pointer"
                        title="Hapus Proyek (Bersyarat)"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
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
