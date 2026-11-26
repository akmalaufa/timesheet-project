package com.eksad.timesheet.presentation.controller;

import com.eksad.timesheet.presentation.dto.project.ProjectCreateRequest;
import com.eksad.timesheet.presentation.dto.project.ProjectResponse;
import com.eksad.timesheet.presentation.dto.project.ProjectUpdateRequest;
import com.eksad.timesheet.service.ProjectService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
@Tag(name = "Project Management", description = "Endpoints untuk master data proyek kerja")
@SecurityRequirement(name = "BearerAuth")
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    @Operation(summary = "Daftar proyek aktif", description = "Mengambil seluruh proyek dengan status active = true untuk dropdown input timesheet & filter laporan")
    public ResponseEntity<List<ProjectResponse>> getActiveProjects() {
        return ResponseEntity.ok(projectService.getActiveProjects());
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Daftar seluruh proyek (Admin)", description = "Mengambil seluruh proyek (aktif & nonaktif) untuk tabel kelola proyek")
    public ResponseEntity<List<ProjectResponse>> getAllProjects() {
        return ResponseEntity.ok(projectService.getAllProjects());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Tambah proyek baru (Admin)", description = "Membuat entri proyek baru dengan validasi kode proyek unik")
    public ResponseEntity<ProjectResponse> createProject(@Valid @RequestBody ProjectCreateRequest request) {
        ProjectResponse response = projectService.createProject(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Ubah proyek (Admin)", description = "Memperbarui nama dan status proyek")
    public ResponseEntity<ProjectResponse> updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectUpdateRequest request
    ) {
        ProjectResponse response = projectService.updateProject(id, request);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Toggle status aktif proyek (Admin)", description = "Mengaktifkan atau menonaktifkan status proyek")
    public ResponseEntity<ProjectResponse> toggleProjectActive(@PathVariable Long id) {
        ProjectResponse response = projectService.toggleProjectActive(id);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Hapus proyek bersyarat (Admin)", description = "Menghapus proyek dari sistem jika belum pernah digunakan dalam catatan jam kerja")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }
}
