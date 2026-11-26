import axiosClient from './axiosClient';
import type {
  Timesheet,
  TimesheetCreateRequest,
  TimesheetUpdateRequest,
} from '../types';

export const timesheetApi = {
  getTimesheets: async (): Promise<Timesheet[]> => {
    const response = await axiosClient.get<Timesheet[]>('/timesheets');
    return response.data;
  },

  getTimesheetById: async (id: number): Promise<Timesheet> => {
    const response = await axiosClient.get<Timesheet>(`/timesheets/${id}`);
    return response.data;
  },

  createTimesheet: async (payload: TimesheetCreateRequest): Promise<Timesheet> => {
    const response = await axiosClient.post<Timesheet>('/timesheets', payload);
    return response.data;
  },

  updateTimesheet: async (id: number, payload: TimesheetUpdateRequest): Promise<Timesheet> => {
    const response = await axiosClient.put<Timesheet>(`/timesheets/${id}`, payload);
    return response.data;
  },

  deleteTimesheet: async (id: number): Promise<void> => {
    await axiosClient.delete(`/timesheets/${id}`);
  },
};
