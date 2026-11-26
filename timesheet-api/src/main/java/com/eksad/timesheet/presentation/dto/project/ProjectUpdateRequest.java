package com.eksad.timesheet.presentation.dto.project;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectUpdateRequest {

    @NotBlank(message = "Nama proyek wajib diisi")
    @Size(max = 150, message = "Nama proyek maksimal 150 karakter")
    private String name;

    private Boolean active;
}
