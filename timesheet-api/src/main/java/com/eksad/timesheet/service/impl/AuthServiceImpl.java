package com.eksad.timesheet.service.impl;

import com.eksad.timesheet.persistence.entity.User;
import com.eksad.timesheet.persistence.repository.UserRepository;
import com.eksad.timesheet.presentation.dto.auth.LoginRequest;
import com.eksad.timesheet.presentation.dto.auth.LoginResponse;
import com.eksad.timesheet.presentation.dto.user.UserResponse;
import com.eksad.timesheet.presentation.exception.ResourceNotFoundException;
import com.eksad.timesheet.security.JwtTokenProvider;
import com.eksad.timesheet.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;

    @Override
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Email atau password salah"));

        if (!Boolean.TRUE.equals(user.getActive())) {
            throw new DisabledException("Akun tidak aktif");
        }

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );
        } catch (BadCredentialsException e) {
            throw new BadCredentialsException("Email atau password salah");
        }

        String token = jwtTokenProvider.generateToken(
                user.getId(),
                user.getEmail(),
                user.getRole().name()
        );

        return LoginResponse.builder()
                .token(token)
                .user(UserResponse.fromEntity(user))
                .build();
    }

    @Override
    public UserResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Pengguna tidak ditemukan dengan email: " + email));

        return UserResponse.fromEntity(user);
    }
}
