package com.eksad.timesheet.service.impl;

import com.eksad.timesheet.persistence.entity.Project;
import com.eksad.timesheet.persistence.repository.ProjectRepository;
import com.eksad.timesheet.persistence.repository.TimesheetRepository;
import com.eksad.timesheet.presentation.dto.project.ProjectCreateRequest;
import com.eksad.timesheet.presentation.dto.project.ProjectResponse;
import com.eksad.timesheet.presentation.dto.project.ProjectUpdateRequest;
import com.eksad.timesheet.presentation.exception.ProjectCodeAlreadyExistsException;
import com.eksad.timesheet.presentation.exception.ProjectHasTimesheetsException;
import com.eksad.timesheet.presentation.exception.ResourceNotFoundException;
import com.eksad.timesheet.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;
    private final TimesheetRepository timesheetRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ProjectResponse> getActiveProjects() {
        return projectRepository.findByActiveTrue()
                .stream()
                .map(ProjectResponse::fromEntity)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectResponse> getAllProjects() {
        return projectRepository.findAll(Sort.by(Sort.Direction.ASC, "code"))
                .stream()
                .map(ProjectResponse::fromEntity)
                .toList();
    }

    @Override
    @Transactional
    public ProjectResponse createProject(ProjectCreateRequest request) {
        String normalizedCode = request.getCode().trim().toUpperCase();

        if (projectRepository.existsByCode(normalizedCode)) {
            throw new ProjectCodeAlreadyExistsException("Kode proyek '" + normalizedCode + "' sudah terdaftar dalam sistem.");
        }

        Project project = Project.builder()
                .code(normalizedCode)
                .name(request.getName().trim())
                .active(true)
                .build();

        Project saved = projectRepository.save(project);
        return ProjectResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public ProjectResponse updateProject(Long id, ProjectUpdateRequest request) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Proyek dengan ID " + id + " tidak ditemukan."));

        project.setName(request.getName().trim());
        if (request.getActive() != null) {
            project.setActive(request.getActive());
        }

        Project updated = projectRepository.save(project);
        return ProjectResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public ProjectResponse toggleProjectActive(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Proyek dengan ID " + id + " tidak ditemukan."));

        project.setActive(!Boolean.TRUE.equals(project.getActive()));
        Project updated = projectRepository.save(project);
        return ProjectResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public void deleteProject(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Proyek dengan ID " + id + " tidak ditemukan."));

        // Validasi Relasional: Cek apakah ada timesheet yang merujuk ke proyek ini
        if (timesheetRepository.existsByProjectId(id)) {
            throw new ProjectHasTimesheetsException(
                    "Proyek [" + project.getCode() + "] tidak dapat dihapus karena sudah memiliki riwayat pencatatan jam kerja. Anda dapat menonaktifkannya agar tidak muncul lagi di timesheet staf."
            );
        }

        projectRepository.delete(project);
    }
}
