import axiosClient from './axiosClient';
import type { ReportFilterParams, TimesheetSummaryResponse } from '../types';

export const reportApi = {
  getTimesheetSummary: async (params?: ReportFilterParams): Promise<TimesheetSummaryResponse> => {
    const response = await axiosClient.get<TimesheetSummaryResponse>('/reports/timesheets', {
      params: {
        date_from: params?.dateFrom,
        date_to: params?.dateTo,
        project_id: params?.projectId,
        user_id: params?.userId,
      },
    });
    return response.data;
  },
};
