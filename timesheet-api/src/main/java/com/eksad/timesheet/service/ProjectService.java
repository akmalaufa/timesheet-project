package com.eksad.timesheet.service;

import com.eksad.timesheet.presentation.dto.project.ProjectCreateRequest;
import com.eksad.timesheet.presentation.dto.project.ProjectResponse;
import com.eksad.timesheet.presentation.dto.project.ProjectUpdateRequest;

import java.util.List;

public interface ProjectService {

    List<ProjectResponse> getActiveProjects();

    List<ProjectResponse> getAllProjects();

    ProjectResponse createProject(ProjectCreateRequest request);

    ProjectResponse updateProject(Long id, ProjectUpdateRequest request);

    ProjectResponse toggleProjectActive(Long id);

    void deleteProject(Long id);
}
