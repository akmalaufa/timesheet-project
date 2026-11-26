package com.eksad.timesheet.persistence.repository;

import com.eksad.timesheet.persistence.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    List<Project> findByActiveTrue();

    Optional<Project> findByCode(String code);

    boolean existsByCode(String code);
}
