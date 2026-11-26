package com.eksad.timesheet;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class TimesheetApiApplication {

	public static void main(String[] args) {
		// 1. Muat file .env dari root monorepo (../) atau direktori kerja saat ini (./)
		try {
			Dotenv dotenv = Dotenv.configure()
					.directory("../")
					.ignoreIfMissing()
					.load();
			dotenv.entries().forEach(entry -> {
				if (System.getProperty(entry.getKey()) == null) {
					System.setProperty(entry.getKey(), entry.getValue());
				}
			});
		} catch (Exception ignored) {
			// Fallback jika aplikasi di-run dari root directory langsung
			try {
				Dotenv dotenv = Dotenv.configure()
						.ignoreIfMissing()
						.load();
				dotenv.entries().forEach(entry -> {
					if (System.getProperty(entry.getKey()) == null) {
						System.setProperty(entry.getKey(), entry.getValue());
					}
				});
			} catch (Exception ignoredInner) {
				// Biarkan Spring Boot membaca dari Environment Variables OS langsung
			}
		}

		// 2. Jalankan Spring Boot Application Lifecycle
		SpringApplication.run(TimesheetApiApplication.class, args);
	}

}
