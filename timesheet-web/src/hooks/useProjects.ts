import { useQuery } from '@tanstack/react-query';
import { projectApi } from '../api';
import type { Project } from '../types';

export const useProjects = () => {
  return useQuery<Project[]>({
    queryKey: ['projects', 'active'],
    queryFn: projectApi.getActiveProjects,
    staleTime: 1000 * 60 * 5,
  });
};
