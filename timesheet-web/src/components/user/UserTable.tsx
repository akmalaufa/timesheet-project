import { Pencil, AlertTriangle, RefreshCw, Users, Plus, Shield } from 'lucide-react';
import { useAuth } from '../../context';
import type { User } from '../../types';

interface UserTableProps {
  users: User[];
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  onRetry: () => void;
  onEdit: (user: User) => void;
  onToggleStatus: (user: User) => Promise<void>;
  onAddNew: () => void;
}

export const UserTable = ({
  users,
  isLoading,
  isError,
  error,
  onRetry,
  onEdit,
  onToggleStatus,
  onAddNew,
}: UserTableProps) => {
  const { user: currentUser } = useAuth();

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
                <div className="h-9 w-9 rounded-full bg-slate-200" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-36 bg-slate-200 rounded" />
                  <div className="h-2.5 w-28 bg-slate-100 rounded" />
                </div>
              </div>
              <div className="h-5 w-16 bg-slate-100 rounded" />
              <div className="h-5 w-16 bg-slate-100 rounded" />
              <div className="h-6 w-11 bg-slate-200 rounded-full" />
              <div className="h-7 w-7 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    const errorMsg =
      (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
      'Gagal memuat daftar pengguna dari server.';

    return (
      <div className="rounded-xl border border-red-200 bg-red-50/50 p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600 mb-3">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-bold text-red-900">Gagal Memuat Data Pengguna</h3>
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

  if (users.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-4 border border-slate-200/60">
          <Users className="h-7 w-7" />
        </div>
        <h3 className="text-sm font-bold text-slate-900">Belum Ada Pengguna Terdaftar</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
          Sistem belum memiliki akun karyawan selain administrator awal.
        </p>
        <div className="mt-5">
          <button
            onClick={onAddNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C5DA7] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#154B88] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Karyawan Pertama</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="px-5 py-3">ID</th>
              <th className="px-5 py-3">Karyawan</th>
              <th className="px-5 py-3">Peran (Role)</th>
              <th className="px-5 py-3">Status Akun</th>
              <th className="px-5 py-3 text-center">Toggle Akses</th>
              <th className="px-5 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {users.map((item) => {
              const isSelf = item.id === currentUser?.id;

              return (
                <tr key={item.id} className="hover:bg-slate-50/75 transition-colors">
                  {/* Kolom ID */}
                  <td className="px-5 py-3.5 whitespace-nowrap font-mono text-[11px] text-slate-400">
                    #{item.id}
                  </td>

                  {/* Kolom Karyawan */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-[#1C5DA7]">
                        {item.name ? item.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{item.name}</span>
                          {isSelf && (
                            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[9px] font-bold text-[#1C5DA7] border border-blue-200">
                              Anda
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500">{item.email}</span>
                      </div>
                    </div>
                  </td>

                  {/* Kolom Role */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider ${
                        item.role === 'ADMIN'
                          ? 'bg-red-50 text-[#E8262C] border border-red-200'
                          : 'bg-blue-50 text-[#1C5DA7] border border-blue-200'
                      }`}
                    >
                      <Shield className="h-2.5 w-2.5" />
                      {item.role}
                    </span>
                  </td>

                  {/* Kolom Status Badge */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-medium ${
                        item.active
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-[#E8262C] border border-red-200'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${item.active ? 'bg-emerald-500' : 'bg-[#E8262C]'}`}
                      />
                      <span>{item.active ? 'Aktif' : 'Nonaktif'}</span>
                    </span>
                  </td>

                  {/* Kolom Toggle Switch Cepat */}
                  <td className="px-5 py-3.5 whitespace-nowrap text-center">
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => onToggleStatus(item)}
                      title={
                        isSelf
                          ? 'Anda tidak dapat menonaktifkan akun Anda sendiri'
                          : item.active
                          ? 'Klik untuk menonaktifkan akun karyawan ini'
                          : 'Klik untuk mengaktifkan kembali akun karyawan ini'
                      }
                      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        isSelf
                          ? 'cursor-not-allowed opacity-40 bg-slate-300'
                          : item.active
                          ? 'cursor-pointer bg-[#1C5DA7]'
                          : 'cursor-pointer bg-slate-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                          item.active ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </td>

                  {/* Kolom Aksi */}
                  <td className="px-5 py-3.5 whitespace-nowrap text-right">
                    <button
                      onClick={() => onEdit(item)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-[#1C5DA7] transition-colors cursor-pointer"
                      title="Ubah Data Pengguna"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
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
