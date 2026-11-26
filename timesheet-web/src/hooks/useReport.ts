import { useQuery } from '@tanstack/react-query';
import { reportApi } from '../api';
import type { ReportFilterParams, TimesheetSummaryResponse } from '../types';

export const useReport = (params?: ReportFilterParams) => {
  return useQuery<TimesheetSummaryResponse>({
    queryKey: ['reports', 'timesheets', params],
    queryFn: () => reportApi.getTimesheetSummary(params),
    staleTime: 1000 * 30,
  });
};
