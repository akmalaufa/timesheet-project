package com.eksad.timesheet.persistence.repository;

import com.eksad.timesheet.persistence.entity.Timesheet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TimesheetRepository extends JpaRepository<Timesheet, Long>, JpaSpecificationExecutor<Timesheet> {

    List<Timesheet> findByUserIdOrderByWorkDateDescCreatedAtDesc(Long userId);

    List<Timesheet> findAllByOrderByWorkDateDescCreatedAtDesc();

    Optional<Timesheet> findByIdAndUserId(Long id, Long userId);

    boolean existsByProjectId(Long projectId);
}
