import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { timesheetApi } from '../api';
import type {
  Timesheet,
  TimesheetCreateRequest,
  TimesheetUpdateRequest,
} from '../types';

export const useTimesheets = () => {
  const queryClient = useQueryClient();

  const syncCachesAfterMutation = () => {
    queryClient.invalidateQueries({ queryKey: ['timesheets'] });
    queryClient.invalidateQueries({ queryKey: ['reports'] });

    // Kompensasi jeda loop polling WAL CDC worker (500ms di worker.py) agar proyeksi MongoDB tersinkron
    setTimeout(() => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    }, 700);
  };

  const timesheetsQuery = useQuery<Timesheet[]>({
    queryKey: ['timesheets'],
    queryFn: timesheetApi.getTimesheets,
    staleTime: 1000 * 30,
  });

  const createMutation = useMutation({
    mutationFn: (payload: TimesheetCreateRequest) => timesheetApi.createTimesheet(payload),
    onSuccess: syncCachesAfterMutation,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: TimesheetUpdateRequest }) =>
      timesheetApi.updateTimesheet(id, payload),
    onSuccess: syncCachesAfterMutation,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => timesheetApi.deleteTimesheet(id),
    onSuccess: syncCachesAfterMutation,
  });

  return {
    ...timesheetsQuery,
    timesheets: timesheetsQuery.data || [],
    createTimesheet: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    createError: createMutation.error,
    updateTimesheet: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    updateError: updateMutation.error,
    deleteTimesheet: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,
  };
};
