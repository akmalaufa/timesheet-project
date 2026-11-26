import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectApi } from '../api';
import { useAuth } from '../context';
import type { Project, ProjectCreateRequest, ProjectUpdateRequest } from '../types';

export const useAdminProjects = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isAdmin = user?.role === 'ADMIN';

  // Kueri seluruh proyek (aktif & nonaktif)
  const projectsQuery = useQuery<Project[]>({
    queryKey: ['admin', 'projects'],
    queryFn: projectApi.getAllProjects,
    enabled: isAdmin,
    staleTime: 1000 * 60 * 5,
  });

  // Mutasi Tambah Proyek
  const createProjectMutation = useMutation({
    mutationFn: (payload: ProjectCreateRequest) => projectApi.createProject(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] }); // Sinkronkan dropdown staf
    },
  });

  // Mutasi Ubah Proyek
  const updateProjectMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ProjectUpdateRequest }) =>
      projectApi.updateProject(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  // Mutasi Toggle Status Aktif/Nonaktif
  const toggleProjectMutation = useMutation({
    mutationFn: (id: number) => projectApi.toggleProjectActive(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  // Mutasi Hapus Proyek (Bersyarat)
  const deleteProjectMutation = useMutation({
    mutationFn: (id: number) => projectApi.deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  return {
    ...projectsQuery,
    projects: projectsQuery.data || [],
    createProject: createProjectMutation.mutateAsync,
    isCreating: createProjectMutation.isPending,
    createError: createProjectMutation.error,
    updateProject: updateProjectMutation.mutateAsync,
    isUpdating: updateProjectMutation.isPending,
    updateError: updateProjectMutation.error,
    toggleProject: toggleProjectMutation.mutateAsync,
    isToggling: toggleProjectMutation.isPending,
    deleteProject: deleteProjectMutation.mutateAsync,
    isDeleting: deleteProjectMutation.isPending,
  };
};
