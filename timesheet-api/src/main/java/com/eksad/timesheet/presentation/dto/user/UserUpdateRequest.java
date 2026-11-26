package com.eksad.timesheet.presentation.dto.user;

import com.eksad.timesheet.persistence.entity.Role;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserUpdateRequest {

    @Size(max = 100, message = "Nama tidak boleh melebihi 100 karakter")
    private String name;

    private Role role;

    private Boolean active;
}
