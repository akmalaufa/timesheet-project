package com.eksad.timesheet.presentation.controller;

import com.eksad.timesheet.presentation.dto.timesheet.TimesheetCreateRequest;
import com.eksad.timesheet.presentation.dto.timesheet.TimesheetResponse;
import com.eksad.timesheet.presentation.dto.timesheet.TimesheetUpdateRequest;
import com.eksad.timesheet.service.TimesheetService;
import io.swagger.v3.oas.annotations.Parameter;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/timesheets")
@RequiredArgsConstructor
public class TimesheetController {

    private final TimesheetService timesheetService;

    @PostMapping
    public ResponseEntity<TimesheetResponse> createTimesheet(
            @Valid @RequestBody TimesheetCreateRequest request,
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails userDetails
    ) {
        TimesheetResponse response = timesheetService.createTimesheet(request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<TimesheetResponse>> getTimesheets(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails userDetails
    ) {
        List<TimesheetResponse> responses = timesheetService.getTimesheets(userDetails.getUsername());
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TimesheetResponse> getTimesheetById(
            @PathVariable Long id,
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails userDetails
    ) {
        TimesheetResponse response = timesheetService.getTimesheetById(id, userDetails.getUsername());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TimesheetResponse> updateTimesheet(
            @PathVariable Long id,
            @Valid @RequestBody TimesheetUpdateRequest request,
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails userDetails
    ) {
        TimesheetResponse response = timesheetService.updateTimesheet(id, request, userDetails.getUsername());
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTimesheet(
            @PathVariable Long id,
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails userDetails
    ) {
        timesheetService.deleteTimesheet(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }
}
