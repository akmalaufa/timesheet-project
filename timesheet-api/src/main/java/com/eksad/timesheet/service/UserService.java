package com.eksad.timesheet.service;

import com.eksad.timesheet.presentation.dto.user.UserCreateRequest;
import com.eksad.timesheet.presentation.dto.user.UserResponse;
import com.eksad.timesheet.presentation.dto.user.UserUpdateRequest;

import java.util.List;

public interface UserService {

    List<UserResponse> getAllUsers();

    UserResponse createUser(UserCreateRequest request);

    UserResponse updateUser(Long id, UserUpdateRequest request);
}
