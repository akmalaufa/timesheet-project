package com.eksad.timesheet.presentation.exception;

/**
 * Exception domain yang dilempar ketika sumber data rekapitulasi (MongoDB) tidak dapat dijangkau.
 * Dipetakan menjadi HTTP 503 Service Unavailable oleh GlobalExceptionHandler.
 */
public class ReportSourceUnavailableException extends RuntimeException {
    public ReportSourceUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
