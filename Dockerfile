# syntax=docker/dockerfile:1
FROM maven:3.10.3-eclipse-temurin-27 AS build
WORKDIR /build
COPY pom.xml ./
COPY src/ src/
COPY *.js *.css index.html *.woff *.svg *.webp Cinzel-OFL.txt ./
RUN --mount=type=cache,target=/root/.m2 mvn --batch-mode --show-version --no-transfer-progress verify

FROM eclipse-temurin:27.0.1.1_4-jre-alpine AS api
WORKDIR /app
COPY --from=build /build/target/aegis-forge.jar /app/aegis-forge.jar
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java","-XX:MaxRAMPercentage=65","-jar","/app/aegis-forge.jar"]

FROM nginx:1.31.11-alpine AS web
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY *.js *.css index.html *.woff *.svg *.webp Cinzel-OFL.txt /usr/share/nginx/html/
EXPOSE 8080
