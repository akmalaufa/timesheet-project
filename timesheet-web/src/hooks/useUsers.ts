import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../api';
import { useAuth } from '../context';
import type { User, UserCreateRequest, UserUpdateRequest } from '../types';

export const useUsers = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isAdmin = user?.role === 'ADMIN';

  const usersQuery = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: userApi.getUsers,
    enabled: isAdmin, // Hanya jalankan kueri jika user adalah ADMIN (mencegah error 403)
    staleTime: 1000 * 60 * 5,
  });

  const createUserMutation = useMutation({
    mutationFn: (payload: UserCreateRequest) => userApi.createUser(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UserUpdateRequest }) =>
      userApi.updateUser(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  return {
    ...usersQuery,
    users: usersQuery.data || [],
    createUser: createUserMutation.mutateAsync,
    isCreating: createUserMutation.isPending,
    createError: createUserMutation.error,
    updateUser: updateUserMutation.mutateAsync,
    isUpdating: updateUserMutation.isPending,
    updateError: updateUserMutation.error,
  };
};
