package com.eksad.timesheet.service;

import com.eksad.timesheet.presentation.dto.report.TimesheetSummaryResponse;

import java.time.LocalDate;

public interface ReportService {

    TimesheetSummaryResponse getTimesheetSummary(
            LocalDate dateFrom,
            LocalDate dateTo,
            Long projectId,
            Long userId,
            String currentUserEmail
    );
}
