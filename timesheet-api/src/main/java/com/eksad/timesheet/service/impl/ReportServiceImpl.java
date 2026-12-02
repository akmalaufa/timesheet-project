package com.eksad.timesheet.service.impl;

import com.eksad.timesheet.persistence.document.TimesheetProjectionDocument;
import com.eksad.timesheet.persistence.entity.Role;
import com.eksad.timesheet.persistence.entity.User;
import com.eksad.timesheet.persistence.repository.UserRepository;
import com.eksad.timesheet.presentation.dto.report.TimesheetSummaryResponse;
import com.eksad.timesheet.presentation.dto.timesheet.TimesheetResponse;
import com.eksad.timesheet.presentation.exception.ReportSourceUnavailableException;
import com.eksad.timesheet.presentation.exception.ResourceNotFoundException;
import com.eksad.timesheet.service.ReportService;
import com.mongodb.MongoException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataAccessException;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private final MongoTemplate mongoTemplate;
    private final UserRepository userRepository;

    @Value("${app.mongo.projection-collection}")
    private String projectionCollection;

    @Override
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

        Query query = buildProjectionQuery(dateFrom, dateTo, projectId, targetUserId);
        List<TimesheetProjectionDocument> documents = fetchProjectionDocuments(query);

        int totalMinutes = documents.stream()
                .mapToInt(doc -> doc.getDurationMinutes() != null ? doc.getDurationMinutes() : 0)
                .sum();

        List<TimesheetResponse> entries = documents.stream()
                .map(TimesheetProjectionDocument::toTimesheetResponse)
                .toList();

        return TimesheetSummaryResponse.builder()
                .totalDurationMinutes(totalMinutes)
                .totalDurationFormatted(formatDuration(totalMinutes))
                .totalEntries(entries.size())
                .entries(entries)
                .build();
    }

    private Query buildProjectionQuery(LocalDate dateFrom, LocalDate dateTo, Long projectId, Long targetUserId) {
        List<Criteria> criteriaList = new ArrayList<>();

        if (targetUserId != null) {
            criteriaList.add(Criteria.where("user.id").is(targetUserId));
        }
        if (projectId != null) {
            criteriaList.add(Criteria.where("project.id").is(projectId));
        }
        if (dateFrom != null || dateTo != null) {
            Criteria dateCriteria = Criteria.where("work_date");
            if (dateFrom != null) {
                dateCriteria.gte(dateFrom.toString());
            }
            if (dateTo != null) {
                dateCriteria.lte(dateTo.toString());
            }
            criteriaList.add(dateCriteria);
        }

        Query query = new Query();
        if (!criteriaList.isEmpty()) {
            query.addCriteria(new Criteria().andOperator(criteriaList.toArray(new Criteria[0])));
        }
        query.with(Sort.by(Sort.Direction.DESC, "work_date")
                .and(Sort.by(Sort.Direction.DESC, "created_at")));

        return query;
    }

    private List<TimesheetProjectionDocument> fetchProjectionDocuments(Query query) {
        try {
            return mongoTemplate.find(query, TimesheetProjectionDocument.class, projectionCollection);
        } catch (DataAccessException | MongoException ex) {
            throw new ReportSourceUnavailableException(
                    "Sumber data rekapitulasi (MongoDB) sedang tidak tersedia atau belum siap",
                    ex
            );
        }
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
