import { useState, useEffect } from 'react';
import { FolderPlus, CheckCircle2, AlertCircle, X, FolderKanban } from 'lucide-react';
import { useAdminProjects } from '../../hooks';
import { ProjectTable, ProjectModal, ProjectDeleteDialog } from '../../components/project';
import type { Project, ProjectCreateRequest, ProjectUpdateRequest } from '../../types';

export const ProjectManagementPage = () => {
  const {
    projects,
    isLoading,
    isError,
    error,
    refetch,
    createProject,
    isCreating,
    updateProject,
    isUpdating,
    toggleProject,
    deleteProject,
    isDeleting,
  } = useAdminProjects();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Auto-dismiss toast setelah 5 detik
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleOpenCreate = () => {
    setProjectToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Project) => {
    setProjectToEdit(item);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (item: Project) => {
    setProjectToDelete(item);
  };

  const handleCreateProject = async (data: ProjectCreateRequest) => {
    await createProject(data);
    setToast({ type: 'success', message: `Proyek [${data.code}] ${data.name} berhasil didaftarkan.` });
  };

  const handleUpdateProject = async (id: number, data: ProjectUpdateRequest) => {
    await updateProject({ id, payload: data });
    setToast({ type: 'success', message: 'Informasi nama proyek berhasil diperbarui.' });
  };

  const handleToggleStatus = async (targetProject: Project) => {
    try {
      await toggleProject(targetProject.id);
      const nextStatusStr = targetProject.active ? 'dinonaktifkan' : 'diaktifkan kembali';
      setToast({
        type: 'success',
        message: `Proyek [${targetProject.code}] berhasil ${nextStatusStr}.`,
      });
    } catch {
      setToast({
        type: 'error',
        message: 'Gagal mengubah status aktif proyek. Silakan coba lagi.',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;

    try {
      await deleteProject(projectToDelete.id);
      setToast({
        type: 'success',
        message: `Proyek [${projectToDelete.code}] ${projectToDelete.name} berhasil dihapus permanen dari sistem.`,
      });
      setProjectToDelete(null);
    } catch (err: unknown) {
      const errResp = (err as { response?: { data?: { message?: string } } })?.response?.data;
      setToast({
        type: 'error',
        message:
          errResp?.message ||
          `Proyek [${projectToDelete.code}] tidak dapat dihapus karena sudah memiliki riwayat pencatatan jam kerja.`,
      });
      setProjectToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert Feedback */}
      {toast && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-xs font-semibold shadow-sm animate-in fade-in duration-150 ${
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
            <span>{toast.message}</span>
          </div>
          <button
            onClick={() => setToast(null)}
            className="rounded p-1 hover:bg-black/5 transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Page Title & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Manajemen Proyek</h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#1C5DA7] border border-blue-200">
              <FolderKanban className="h-3 w-3 text-[#1C5DA7]" />
              <span>{projects.length} Proyek</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Kelola master data proyek kerja, ubah nama, dan atur ketersediaan proyek untuk pencatatan timesheet staf.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1C5DA7] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#154B88] transition-colors cursor-pointer"
        >
          <FolderPlus className="h-4 w-4" />
          <span>Tambah Proyek Baru</span>
        </button>
      </div>

      {/* Tabel Master Proyek */}
      <ProjectTable
        projects={projects}
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
        onToggleStatus={handleToggleStatus}
        onAddNew={handleOpenCreate}
      />

      {/* Modal Tambah / Ubah Proyek */}
      <ProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        projectToEdit={projectToEdit}
        onSubmitCreate={handleCreateProject}
        onSubmitUpdate={handleUpdateProject}
        isSubmitting={isCreating || isUpdating}
      />

      {/* Dialog Konfirmasi Hapus Proyek Bersyarat */}
      <ProjectDeleteDialog
        isOpen={!!projectToDelete}
        project={projectToDelete}
        onClose={() => setProjectToDelete(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
};
