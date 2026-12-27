# 회원가입 앱 (`signup-v3`) README

## 서버 여는 방법 (빠른 시작)

실행 기준 폴더는 **`v3.0`(또는 `signup-v3`)** 루트입니다. Windows PowerShell 구버전에서는 `&&` 대신 `;`를 사용하세요.

### 1. 최초 1회 의존성 설치

```
cd server; npm install; cd ..\client; npm install; cd ..
```

### 2. 개발 모드 (터미널 2개)

* 터미널 1 (Node.js API 서버 — `http://localhost:4000`):

  ```
  cd server; npm run dev
  ```

* 터미널 2 (React 화면 — `http://localhost:5173`, 브라우저 자동 오픈):

  ```
  cd client; npm run dev
  ```

## 프로젝트 개요

「서식(公文書)」 콘셉트의 회원가입 화면을 **React(TypeScript)** 와 **Node.js(Express)** 로 구성한 풀스택 예제입니다.

* 클라이언트 실시간 유효성 검사(이름, 이메일, 휴대폰 자동 하이픈, 비밀번호 강도 표시, 약관 전체/개별 동의)

* Vite 개발 프록시(`/api` → `http://localhost:4000`) 및 프로덕션 빌드 정적 서빙 지원

* 서버 측 입력값 검증 및 중복 이메일(`409 Conflict`) 처리

## 폴더 구조

```
signup-app/
├── server/
│   ├── package.json
│   └── index.js          # Node.js API + (선택) 빌드된 React 정적 서빙
└── client/
    ├── package.json
    ├── index.html
    ├── vite.config.ts
    ├── tsconfig.json
    ├── tsconfig.node.json
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── style.css
        └── vite-env.d.ts
```

## 주요 파일 역할

* `server/package.json`: Express, CORS 의존성 및 `dev` / `start` 스크립트 정의

* `server/index.js`: `GET /api/health`, `POST /api/signup` 엔드포인트 및 `client/dist` 정적 파일 제공

* `client/package.json`: React, Vite, TypeScript 의존성 및 `dev` / `build` / `preview` 스크립트 정의

* `client/index.html`: 한글 폰트(`Gowun Batang`, `Noto Sans KR`) 로드 및 루트 마운트 포인트

* `client/vite.config.ts`: 개발 서버 포트(`5173`) 및 `/api` 프록시 설정

* `client/tsconfig.json`: src/ 안의 화면 코드(App.tsx, main.tsx 등)를 검사합니다.

* `client/tsconfig.node.json`: vite.config.ts 처럼 빌드·개발 서버 설정 파일의 타입을 검사합니다.

* `client/src/main.tsx`: React 진입점 및 스타일 시트 연결

* `client/src/App.tsx`: 회원가입 폼 상태, 검증 로직, 접수 완료(도장) 화면, API 호출

* `client/src/style.css`: 「서식(公文書)」 테마, 반응형 레이아웃, 오류/강도 표시 스타일

* `client/src/vite-env.d.ts`: Vite 클라이언트 전용 전역 타입(정적 에셋 import 및 import.meta.env 환경변수 타입)을 TypeScript에 인식시키는 선언 파일입니다.

## API 명세

| 메서드 | 경로 | 설명 | 
| ----- | ----- | ----- | 
| `GET` | `/api/health` | 서버 상태 및 기본 링크 확인 | 
| `POST` | `/api/signup` | 회원정보·약관 동의 검증 후 가입 접수 (`201` / `400` / `409`) | 

## 운영 참고 사항

* 현재 `users` 배열은 메모리 임시 저장소이므로 서버 재시작 시 데이터가 초기화됩니다. 실서비스에서는 PostgreSQL 등 영속 DB로 교체하세요.

* TypeScript 설정을 분리해 둔 경우(`tsconfig.json`, `tsconfig.node.json`) `include` 경로와 `src` 내 `.ts`/`.tsx` 파일 존재 여부를 함께 확인하세요.