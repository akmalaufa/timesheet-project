import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { timesheetApi } from '../api';
import type {
  Timesheet,
  TimesheetCreateRequest,
  TimesheetUpdateRequest,
} from '../types';

export const useTimesheets = () => {
  const queryClient = useQueryClient();

  const timesheetsQuery = useQuery<Timesheet[]>({
    queryKey: ['timesheets'],
    queryFn: timesheetApi.getTimesheets,
    staleTime: 1000 * 30,
  });

  const createMutation = useMutation({
    mutationFn: (payload: TimesheetCreateRequest) => timesheetApi.createTimesheet(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timesheets'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: TimesheetUpdateRequest }) =>
      timesheetApi.updateTimesheet(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timesheets'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => timesheetApi.deleteTimesheet(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timesheets'] });
    },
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
