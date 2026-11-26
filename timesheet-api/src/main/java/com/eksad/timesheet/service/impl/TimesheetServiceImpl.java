package com.eksad.timesheet.service.impl;

import com.eksad.timesheet.persistence.entity.Project;
import com.eksad.timesheet.persistence.entity.Role;
import com.eksad.timesheet.persistence.entity.Timesheet;
import com.eksad.timesheet.persistence.entity.User;
import com.eksad.timesheet.persistence.repository.ProjectRepository;
import com.eksad.timesheet.persistence.repository.TimesheetRepository;
import com.eksad.timesheet.persistence.repository.UserRepository;
import com.eksad.timesheet.presentation.dto.timesheet.TimesheetCreateRequest;
import com.eksad.timesheet.presentation.dto.timesheet.TimesheetResponse;
import com.eksad.timesheet.presentation.dto.timesheet.TimesheetUpdateRequest;
import com.eksad.timesheet.presentation.exception.ForbiddenException;
import com.eksad.timesheet.presentation.exception.ResourceNotFoundException;
import com.eksad.timesheet.service.TimesheetService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TimesheetServiceImpl implements TimesheetService {

    private final TimesheetRepository timesheetRepository;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;

    @Override
    @Transactional
    public TimesheetResponse createTimesheet(TimesheetCreateRequest request, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Pengguna tidak ditemukan"));

        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project tidak ditemukan dengan ID: " + request.getProjectId()));

        if (request.getWorkDate().isAfter(LocalDate.now())) {
            throw new IllegalArgumentException("Tanggal kerja tidak boleh di masa depan");
        }

        if (!Boolean.TRUE.equals(project.getActive())) {
            throw new IllegalArgumentException("Project tidak aktif atau tidak ditemukan");
        }

        Timesheet timesheet = Timesheet.builder()
                .user(currentUser)
                .project(project)
                .workDate(request.getWorkDate())
                .activity(request.getActivity().trim())
                .durationMinutes(request.getDurationMinutes())
                .notes(request.getNotes() != null ? request.getNotes().trim() : null)
                .build();

        Timesheet savedTimesheet = timesheetRepository.save(timesheet);
        return TimesheetResponse.fromEntity(savedTimesheet);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TimesheetResponse> getTimesheets(String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Pengguna tidak ditemukan"));

        if (currentUser.getRole() == Role.ADMIN) {
            return timesheetRepository.findAllByOrderByWorkDateDescCreatedAtDesc()
                    .stream()
                    .map(TimesheetResponse::fromEntity)
                    .toList();
        } else {
            return timesheetRepository.findByUserIdOrderByWorkDateDescCreatedAtDesc(currentUser.getId())
                    .stream()
                    .map(TimesheetResponse::fromEntity)
                    .toList();
        }
    }

    @Override
    @Transactional(readOnly = true)
    public TimesheetResponse getTimesheetById(Long id, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Pengguna tidak ditemukan"));

        Timesheet timesheet = timesheetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Timesheet tidak ditemukan dengan ID: " + id));

        if (currentUser.getRole() != Role.ADMIN && !timesheet.getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Anda tidak memiliki izin untuk melihat timesheet ini");
        }

        return TimesheetResponse.fromEntity(timesheet);
    }

    @Override
    @Transactional
    public TimesheetResponse updateTimesheet(Long id, TimesheetUpdateRequest request, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Pengguna tidak ditemukan"));

        Timesheet timesheet = timesheetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Timesheet tidak ditemukan dengan ID: " + id));

        if (!timesheet.getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Hanya pemilik entri yang dapat mengubah timesheet");
        }

        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project tidak ditemukan dengan ID: " + request.getProjectId()));

        if (request.getWorkDate().isAfter(LocalDate.now())) {
            throw new IllegalArgumentException("Tanggal kerja tidak boleh di masa depan");
        }

        if (!Boolean.TRUE.equals(project.getActive())) {
            throw new IllegalArgumentException("Project tidak aktif atau tidak ditemukan");
        }

        timesheet.setProject(project);
        timesheet.setWorkDate(request.getWorkDate());
        timesheet.setActivity(request.getActivity().trim());
        timesheet.setDurationMinutes(request.getDurationMinutes());
        timesheet.setNotes(request.getNotes() != null ? request.getNotes().trim() : null);

        Timesheet updatedTimesheet = timesheetRepository.save(timesheet);
        return TimesheetResponse.fromEntity(updatedTimesheet);
    }

    @Override
    @Transactional
    public void deleteTimesheet(Long id, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Pengguna tidak ditemukan"));

        Timesheet timesheet = timesheetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Timesheet tidak ditemukan dengan ID: " + id));

        if (!timesheet.getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("Hanya pemilik entri yang dapat menghapus timesheet");
        }

        timesheetRepository.delete(timesheet);
    }
}
