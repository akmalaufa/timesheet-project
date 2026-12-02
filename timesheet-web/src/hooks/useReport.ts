import { useQuery } from '@tanstack/react-query';
import { reportApi } from '../api';
import type { ReportFilterParams, TimesheetSummaryResponse } from '../types';

export const useReport = (params?: ReportFilterParams) => {
  return useQuery<TimesheetSummaryResponse>({
    queryKey: ['reports', 'timesheets', params],
    queryFn: () => reportApi.getTimesheetSummary(params),
    staleTime: 0,
    refetchOnMount: 'always',
    retry: (failureCount, error) => {
      const status = (error as { response?: { status?: number } })?.response?.status;
      if (status && (status === 503 || (status >= 400 && status < 500))) {
        return false;
      }
      return failureCount < 1;
    },
  });
};
