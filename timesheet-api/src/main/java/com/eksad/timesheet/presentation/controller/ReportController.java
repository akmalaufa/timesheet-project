package com.eksad.timesheet.presentation.controller;

import com.eksad.timesheet.presentation.dto.report.TimesheetSummaryResponse;
import com.eksad.timesheet.service.ReportService;
import io.swagger.v3.oas.annotations.Parameter;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/timesheets")
    public ResponseEntity<TimesheetSummaryResponse> getTimesheetSummary(
            @RequestParam(name = "date_from", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,

            @RequestParam(name = "date_to", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo,

            @RequestParam(name = "project_id", required = false) Long projectId,

            @RequestParam(name = "user_id", required = false) Long userId,

            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails userDetails
    ) {
        TimesheetSummaryResponse response = reportService.getTimesheetSummary(
                dateFrom,
                dateTo,
                projectId,
                userId,
                userDetails.getUsername()
        );
        return ResponseEntity.ok(response);
    }
}
