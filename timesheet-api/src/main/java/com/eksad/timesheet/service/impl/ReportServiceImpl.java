package com.eksad.timesheet.service.impl;

import com.eksad.timesheet.persistence.entity.Role;
import com.eksad.timesheet.persistence.entity.Timesheet;
import com.eksad.timesheet.persistence.entity.User;
import com.eksad.timesheet.persistence.repository.TimesheetRepository;
import com.eksad.timesheet.persistence.repository.UserRepository;
import com.eksad.timesheet.presentation.dto.report.TimesheetSummaryResponse;
import com.eksad.timesheet.presentation.dto.timesheet.TimesheetResponse;
import com.eksad.timesheet.presentation.exception.ResourceNotFoundException;
import com.eksad.timesheet.service.ReportService;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private final TimesheetRepository timesheetRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public TimesheetSummaryResponse getTimesheetSummary(
            LocalDate dateFrom,
            LocalDate dateTo,
            Long projectId,
            Long userId,
            String currentUserEmail
    ) {
        if (dateFrom != null && dateTo != null && dateFrom.isAfter(dateTo)) {
            throw new IllegalArgumentException("Tanggal awal tidak boleh melewati tanggal akhir");
        }

        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Pengguna tidak ditemukan"));

        Long targetUserId = (currentUser.getRole() == Role.ADMIN) ? userId : currentUser.getId();

        Specification<Timesheet> spec = (root, query, cb) -> {
            if (query != null && !Long.class.equals(query.getResultType())) {
                root.fetch("user", JoinType.LEFT);
                root.fetch("project", JoinType.LEFT);
            }

            List<Predicate> predicates = new ArrayList<>();

            if (targetUserId != null) {
                predicates.add(cb.equal(root.get("user").get("id"), targetUserId));
            }
            if (projectId != null) {
                predicates.add(cb.equal(root.get("project").get("id"), projectId));
            }
            if (dateFrom != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("workDate"), dateFrom));
            }
            if (dateTo != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("workDate"), dateTo));
            }

            if (query != null) {
                query.distinct(true);
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort sort = Sort.by(Sort.Direction.DESC, "workDate").and(Sort.by(Sort.Direction.DESC, "createdAt"));
        List<Timesheet> timesheets = timesheetRepository.findAll(spec, sort);

        int totalMinutes = timesheets.stream()
                .mapToInt(Timesheet::getDurationMinutes)
                .sum();

        List<TimesheetResponse> entries = timesheets.stream()
                .map(TimesheetResponse::fromEntity)
                .toList();

        return TimesheetSummaryResponse.builder()
                .totalDurationMinutes(totalMinutes)
                .totalDurationFormatted(formatDuration(totalMinutes))
                .totalEntries(entries.size())
                .entries(entries)
                .build();
    }

    private String formatDuration(int totalMinutes) {
        if (totalMinutes == 0) {
            return "0 menit";
        }

        int hours = totalMinutes / 60;
        int minutes = totalMinutes % 60;

        if (hours > 0 && minutes > 0) {
            return hours + " jam " + minutes + " menit";
        } else if (hours > 0) {
            return hours + " jam";
        } else {
            return minutes + " menit";
        }
    }
}
