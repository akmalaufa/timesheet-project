import { useState, useEffect } from 'react';
import { UserPlus, CheckCircle2, AlertCircle, X, Users } from 'lucide-react';
import { useUsers } from '../../hooks';
import { UserTable, UserModal } from '../../components/user';
import type { User, UserCreateRequest, UserUpdateRequest } from '../../types';

export const UserManagementPage = () => {
  const {
    users,
    isLoading,
    isError,
    error,
    refetch,
    createUser,
    isCreating,
    updateUser,
    isUpdating,
  } = useUsers();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Auto-dismiss toast setelah 4 detik
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleOpenCreate = () => {
    setUserToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: User) => {
    setUserToEdit(item);
    setIsModalOpen(true);
  };

  const handleCreateUser = async (data: UserCreateRequest) => {
    await createUser(data);
    setToast({ type: 'success', message: `Akun untuk ${data.name} berhasil didaftarkan.` });
  };

  const handleUpdateUser = async (id: number, data: UserUpdateRequest) => {
    await updateUser({ id, payload: data });
    setToast({ type: 'success', message: 'Data akun karyawan berhasil diperbarui.' });
  };

  const handleToggleStatus = async (targetUser: User) => {
    const nextStatus = !targetUser.active;
    try {
      await updateUser({
        id: targetUser.id,
        payload: {
          name: targetUser.name,
          role: targetUser.role,
          active: nextStatus,
        },
      });
      setToast({
        type: 'success',
        message: `Akun ${targetUser.name} berhasil diubah menjadi ${nextStatus ? 'Aktif' : 'Nonaktif'}.`,
      });
    } catch {
      setToast({
        type: 'error',
        message: `Gagal mengubah status akun ${targetUser.name}. Silakan coba lagi.`,
      });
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
            <h1 className="text-lg font-bold tracking-tight text-slate-900">Manajemen Pengguna</h1>
            <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-mono font-semibold text-[#1C5DA7] border border-blue-200">
              <Users className="h-3 w-3 text-[#1C5DA7]" />
              {users.length} Karyawan
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Kelola akun karyawan, hak akses peranan, dan status keaktifan akun dalam sistem EKSAD Timesheet.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1C5DA7] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#154B88] transition-colors cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          <span>Tambah Karyawan Baru</span>
        </button>
      </div>

      {/* Tabel Data Master Karyawan */}
      <UserTable
        users={users}
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        onEdit={handleOpenEdit}
        onToggleStatus={handleToggleStatus}
        onAddNew={handleOpenCreate}
      />

      {/* Modal Form Tambah/Edit Karyawan */}
      <UserModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setUserToEdit(null);
        }}
        userToEdit={userToEdit}
        onSubmitCreate={handleCreateUser}
        onSubmitUpdate={handleUpdateUser}
        isSubmitting={isCreating || isUpdating}
      />
    </div>
  );
};
