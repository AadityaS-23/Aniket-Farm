# Aniket Farmhouse backend — build once with Maven (JDK 21), run on a slim JRE.
# Railway auto-detects this Dockerfile when the service's Root Directory is "backend".

# ---- build stage ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
# cache dependencies first
COPY pom.xml .
RUN mvn -q -e -B dependency:go-offline
# then build the app
COPY src ./src
RUN mvn -q -B -DskipTests package

# ---- run stage ----
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
# Railway sets $PORT; application.properties already reads it (server.port=${PORT:...}).
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
