package com.eksad.timesheet.persistence.document;

import com.eksad.timesheet.presentation.dto.timesheet.TimesheetResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;

/**
 * Representasi dokumen MongoDB pada collection proyeksi CDC (Read-Model).
 * Nama collection ditentukan dinamis saat query via MongoTemplate dari properti env.
 */
@Document
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TimesheetProjectionDocument {

    @Id
    private Long id;

    @Field("timesheet_id")
    private Long timesheetId;

    @Field("work_date")
    private String workDate;

    private String activity;

    @Field("duration_minutes")
    private Integer durationMinutes;

    private String notes;

    @Field("created_at")
    private String createdAt;

    @Field("updated_at")
    private String updatedAt;

    private UserProjection user;

    private ProjectProjection project;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UserProjection {
        @Field("id")
        private Long id;
        private String name;
        private String email;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ProjectProjection {
        @Field("id")
        private Long id;
        private String code;
        private String name;
    }

    /**
     * Meratakan dokumen nested MongoDB menjadi DTO TimesheetResponse agar kontrak API tetap identik.
     */
    public TimesheetResponse toTimesheetResponse() {
        return TimesheetResponse.builder()
                .id(this.id != null ? this.id : this.timesheetId)
                .userId(this.user != null ? this.user.getId() : null)
                .userName(this.user != null ? this.user.getName() : null)
                .userEmail(this.user != null ? this.user.getEmail() : null)
                .projectId(this.project != null ? this.project.getId() : null)
                .projectCode(this.project != null ? this.project.getCode() : null)
                .projectName(this.project != null ? this.project.getName() : null)
                .workDate(parseLocalDate(this.workDate))
                .activity(this.activity)
                .durationMinutes(this.durationMinutes)
                .notes(this.notes)
                .createdAt(parseInstant(this.createdAt))
                .updatedAt(parseInstant(this.updatedAt))
                .build();
    }

    private static LocalDate parseLocalDate(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return LocalDate.parse(value);
    }

    private static Instant parseInstant(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return OffsetDateTime.parse(value).toInstant();
        } catch (DateTimeParseException ex) {
            try {
                return Instant.parse(value);
            } catch (DateTimeParseException fallbackEx) {
                return LocalDateTime.parse(value).toInstant(ZoneOffset.UTC);
            }
        }
    }
}
