package com.eksad.timesheet.service;

import com.eksad.timesheet.presentation.dto.auth.LoginRequest;
import com.eksad.timesheet.presentation.dto.auth.LoginResponse;
import com.eksad.timesheet.presentation.dto.user.UserResponse;

public interface AuthService {

    LoginResponse login(LoginRequest request);

    UserResponse getCurrentUser(String email);
}
