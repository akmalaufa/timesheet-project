package com.eksad.timesheet.presentation.dto.timesheet;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimesheetUpdateRequest {

    @NotNull(message = "Project wajib dipilih")
    private Long projectId;

    @NotNull(message = "Tanggal kerja wajib diisi")
    @PastOrPresent(message = "Tanggal kerja tidak boleh di masa depan")
    private LocalDate workDate;

    @NotBlank(message = "Aktivitas wajib diisi")
    @Size(max = 255, message = "Aktivitas tidak boleh melebihi 255 karakter")
    private String activity;

    @NotNull(message = "Durasi wajib diisi")
    @Min(value = 1, message = "Durasi harus berupa bilangan bulat positif lebih dari 0")
    private Integer durationMinutes;

    @Size(max = 1000, message = "Catatan tidak boleh melebihi 1000 karakter")
    private String notes;
}
