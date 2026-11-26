package com.eksad.timesheet.presentation.dto.report;

import com.eksad.timesheet.presentation.dto.timesheet.TimesheetResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimesheetSummaryResponse {

    private Integer totalDurationMinutes;
    private String totalDurationFormatted;
    private Integer totalEntries;
    private List<TimesheetResponse> entries;
}
