package com.eksad.timesheet.presentation.dto.timesheet;

import com.eksad.timesheet.persistence.entity.Timesheet;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimesheetResponse {

    private Long id;
    private Long userId;
    private String userName;
    private String userEmail;
    private Long projectId;
    private String projectCode;
    private String projectName;
    private LocalDate workDate;
    private String activity;
    private Integer durationMinutes;
    private String notes;
    private Instant createdAt;
    private Instant updatedAt;

    public static TimesheetResponse fromEntity(Timesheet timesheet) {
        return TimesheetResponse.builder()
                .id(timesheet.getId())
                .userId(timesheet.getUser().getId())
                .userName(timesheet.getUser().getName())
                .userEmail(timesheet.getUser().getEmail())
                .projectId(timesheet.getProject().getId())
                .projectCode(timesheet.getProject().getCode())
                .projectName(timesheet.getProject().getName())
                .workDate(timesheet.getWorkDate())
                .activity(timesheet.getActivity())
                .durationMinutes(timesheet.getDurationMinutes())
                .notes(timesheet.getNotes())
                .createdAt(timesheet.getCreatedAt())
                .updatedAt(timesheet.getUpdatedAt())
                .build();
    }
}
