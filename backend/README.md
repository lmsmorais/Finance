Backend Spring Boot com persistência H2

Requisitos: Java 17+ e Maven, ou Docker.

Para rodar com Maven:

```bash
cd backend
mvn -DskipTests spring-boot:run
```

Para rodar com Docker:

```bash
docker run --rm -v "$PWD"/backend:/workspace -w /workspace -p 8080:8080 maven:3.9.6-eclipse-temurin-17 mvn -DskipTests spring-boot:run
```

A aplicação persiste dados em `backend/data/finance-db`.

API:
- GET /expenses
- POST /expenses  (JSON body: { "description": "..", "value": 123, "month": "Março" })
- PUT /expenses/{id}  (JSON body: { "description": "..", "value": 123, "month": "Abril" })
- DELETE /expenses/{id}
- H2 console: /h2-console
