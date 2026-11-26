package com.eksad.timesheet.presentation.exception;

public class ProjectCodeAlreadyExistsException extends RuntimeException {
    public ProjectCodeAlreadyExistsException(String message) {
        super(message);
    }
}
