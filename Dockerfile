# syntax=docker/dockerfile:1
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml ./
COPY src/ src/
COPY *.js *.css index.html *.woff *.svg *.webp Cinzel-OFL.txt ./
RUN --mount=type=cache,target=/root/.m2 mvn --batch-mode --no-transfer-progress package

FROM eclipse-temurin:21-jre-alpine AS api
WORKDIR /app
COPY --from=build /build/target/aegis-forge.jar /app/aegis-forge.jar
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java","-XX:MaxRAMPercentage=65","-jar","/app/aegis-forge.jar"]

FROM nginx:stable-alpine AS web
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY *.js *.css index.html *.woff *.svg *.webp Cinzel-OFL.txt /usr/share/nginx/html/
EXPOSE 8080
