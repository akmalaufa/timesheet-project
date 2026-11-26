import axiosClient from './axiosClient';
import type { User, UserCreateRequest, UserUpdateRequest } from '../types';

export const userApi = {
  getUsers: async (): Promise<User[]> => {
    const response = await axiosClient.get<User[]>('/users');
    return response.data;
  },

  createUser: async (payload: UserCreateRequest): Promise<User> => {
    const response = await axiosClient.post<User>('/users', payload);
    return response.data;
  },

  updateUser: async (id: number, payload: UserUpdateRequest): Promise<User> => {
    const response = await axiosClient.patch<User>(`/users/${id}`, payload);
    return response.data;
  },
};
