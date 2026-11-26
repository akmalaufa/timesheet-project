# ==============================================================================
# MULTI-STAGE DOCKERFILE: SPRING BOOT 3 (JAVA 17)
# Standard: Lean Alpine Image + Non-Root Security + JVM Container Optimization
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: Build the Executable JAR
# ------------------------------------------------------------------------------
FROM maven:3.9.6-eclipse-temurin-17-alpine AS builder
WORKDIR /build

# Copy Maven files
COPY pom.xml .
COPY .mvn .mvn
COPY mvnw .

# Copy source code
COPY src ./src

# Build production JAR without tests (tests verified independently)
RUN mvn clean package -DskipTests

# ------------------------------------------------------------------------------
# Stage 2: Minimalist Production JRE Runtime
# ------------------------------------------------------------------------------
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Security: Jalankan sebagai user non-root
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy file jar hasil kompilasi dari builder stage
COPY --from=builder /build/target/*.jar app.jar

# Expose port Spring Boot
EXPOSE 8080

# Gunakan non-root user
USER appuser:appgroup

# Flag optimasi alokasi RAM container untuk JVM
ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
