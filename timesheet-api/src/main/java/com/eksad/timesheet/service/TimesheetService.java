package com.eksad.timesheet.service;

import com.eksad.timesheet.presentation.dto.timesheet.TimesheetCreateRequest;
import com.eksad.timesheet.presentation.dto.timesheet.TimesheetResponse;
import com.eksad.timesheet.presentation.dto.timesheet.TimesheetUpdateRequest;

import java.util.List;

public interface TimesheetService {

    TimesheetResponse createTimesheet(TimesheetCreateRequest request, String currentUserEmail);

    List<TimesheetResponse> getTimesheets(String currentUserEmail);

    TimesheetResponse getTimesheetById(Long id, String currentUserEmail);

    TimesheetResponse updateTimesheet(Long id, TimesheetUpdateRequest request, String currentUserEmail);

    void deleteTimesheet(Long id, String currentUserEmail);
}
