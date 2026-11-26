import { useState, useEffect, type FormEvent } from 'react';
import { X, User as UserIcon, Mail, Lock, Shield, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import type { User, Role, UserCreateRequest, UserUpdateRequest } from '../../types';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  userToEdit?: User | null;
  onSubmitCreate: (data: UserCreateRequest) => Promise<void>;
  onSubmitUpdate: (id: number, data: UserUpdateRequest) => Promise<void>;
  isSubmitting: boolean;
}

export const UserModal = ({
  isOpen,
  onClose,
  userToEdit,
  onSubmitCreate,
  onSubmitUpdate,
  isSubmitting,
}: UserModalProps) => {
  const isEditMode = !!userToEdit;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('USER');
  const [active, setActive] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (userToEdit) {
        setName(userToEdit.name);
        setEmail(userToEdit.email);
        setPassword('');
        setRole(userToEdit.role);
        setActive(userToEdit.active);
      } else {
        setName('');
        setEmail('');
        setPassword('');
        setRole('USER');
        setActive(true);
      }
      setErrorMsg(null);
    }
  }, [isOpen, userToEdit]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg('Nama lengkap karyawan wajib diisi.');
      return;
    }

    if (!isEditMode) {
      if (!email.trim()) {
        setErrorMsg('Alamat email wajib diisi.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Kata sandi awal minimal 6 karakter.');
        return;
      }
    }

    try {
      if (isEditMode && userToEdit) {
        await onSubmitUpdate(userToEdit.id, {
          name: name.trim(),
          role,
          active,
        });
      } else {
        await onSubmitCreate({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          role,
        });
      }
      onClose();
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      const respData = (err as { response?: { data?: { message?: string } } })?.response?.data;

      if (status === 409) {
        setErrorMsg('Alamat email sudah terdaftar dalam sistem. Gunakan email lain.');
      } else {
        setErrorMsg(respData?.message || 'Gagal menyimpan data pengguna. Silakan coba lagi.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {isEditMode ? 'Ubah Data Karyawan' : 'Tambah Karyawan Baru'}
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {isEditMode
                ? 'Perbarui nama, peran, atau status keaktifan akun karyawan.'
                : 'Daftarkan akun karyawan baru untuk akses portal timesheet.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Input Nama Lengkap */}
          <div>
            <label htmlFor="name" className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Lengkap <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <UserIcon className="h-4 w-4" />
              </div>
              <input
                id="name"
                type="text"
                required
                placeholder="Contoh: Budi Santoso"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="block w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>
          </div>

          {/* Input Email */}
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1">
              Alamat Email <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Mail className="h-4 w-4" />
              </div>
              <input
                id="email"
                type="email"
                required
                disabled={isEditMode}
                placeholder="budi.santoso@eksad.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`block w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 ${
                  isEditMode ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white'
                }`}
              />
            </div>
            {isEditMode && (
              <p className="text-[10px] text-slate-400 mt-1">
                Alamat email terdaftar sebagai identitas unik dan tidak dapat diubah.
              </p>
            )}
          </div>

          {/* Input Password (Hanya Mode Tambah) */}
          {!isEditMode && (
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-slate-700 mb-1">
                Kata Sandi Awal <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>
          )}

          {/* Pilihan Role */}
          <div>
            <label htmlFor="role" className="block text-xs font-semibold text-slate-700 mb-1">
              Peran Akun (Role) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Shield className="h-4 w-4" />
              </div>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="block w-full rounded-lg border border-slate-300 pl-9 pr-8 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 bg-white"
              >
                <option value="USER">USER (Karyawan Biasa - Input Log & Laporan Mandiri)</option>
                <option value="ADMIN">ADMIN (Pimpinan - Akses Seluruh Laporan & Kelola User)</option>
              </select>
            </div>
          </div>

          {/* Toggle Status Aktif (Mode Edit) */}
          {isEditMode && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-center justify-between">
              <div>
                <span className="block text-xs font-semibold text-slate-900">Status Akun</span>
                <span className="text-[11px] text-slate-500">
                  {active ? 'Akun aktif dan dapat login' : 'Akun dinonaktifkan (akses diblokir)'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActive(!active)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  active ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                    active ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          )}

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
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{isEditMode ? 'Perbarui Data' : 'Daftarkan Karyawan'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
