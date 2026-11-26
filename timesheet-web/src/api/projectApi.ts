import axiosClient from './axiosClient';
import type { Project, ProjectCreateRequest, ProjectUpdateRequest } from '../types';

export const projectApi = {
  // Mengambil daftar proyek aktif (untuk staf input timesheet & filter laporan)
  getActiveProjects: async (): Promise<Project[]> => {
    const response = await axiosClient.get<Project[]>('/projects');
    return response.data;
  },

  // Mengambil seluruh proyek aktif & nonaktif (khusus Admin)
  getAllProjects: async (): Promise<Project[]> => {
    const response = await axiosClient.get<Project[]>('/projects/all');
    return response.data;
  },

  // Membuat proyek baru (khusus Admin)
  createProject: async (payload: ProjectCreateRequest): Promise<Project> => {
    const response = await axiosClient.post<Project>('/projects', payload);
    return response.data;
  },

  // Mengubah nama/status proyek (khusus Admin)
  updateProject: async (id: number, payload: ProjectUpdateRequest): Promise<Project> => {
    const response = await axiosClient.put<Project>(`/projects/${id}`, payload);
    return response.data;
  },

  // Toggle status aktif/nonaktif proyek (khusus Admin)
  toggleProjectActive: async (id: number): Promise<Project> => {
    const response = await axiosClient.patch<Project>(`/projects/${id}`);
    return response.data;
  },

  // Hapus proyek bersyarat (khusus Admin - ditolak jika memiliki riwayat timesheet)
  deleteProject: async (id: number): Promise<void> => {
    await axiosClient.delete(`/projects/${id}`);
  },
};
