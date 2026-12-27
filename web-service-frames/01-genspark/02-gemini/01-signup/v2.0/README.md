# Aurora 회원가입
필요: Node.js(LTS), PostgreSQL, (Java 서버를 쓸 때) JDK 25 + Maven

## 1. DB
    createdb aurora
    psql -d aurora -f db/schema.sql

## 2. 서버: 둘 중 하나만 실행
Node (server-node 폴더)

    npm init -y && npm pkg set type=module
    npm i express express-rate-limit bcryptjs pg zod
    npm i -D typescript tsx @types/express @types/pg
    DATABASE_URL=postgres://사용자:비밀번호@localhost:5432/aurora npx tsx server.ts

Java (server-java 폴더) — web/vite.config.ts의 3000을 8080으로 변경

    DB_USER=사용자 DB_PASSWORD=비밀번호 mvn spring-boot:run

Windows PowerShell에서는 `$env:DB_USER="사용자"`처럼 환경변수를 먼저 지정한 뒤 명령을 실행하세요.

## 3. 화면 (aurora 폴더에서)
    npm create vite@latest my-web -- --template react-ts
`web` 폴더의 파일을 `my-web`의 같은 위치에 덮어쓰고, `my-web`에서 `npm install` 후 `npm run dev`.
