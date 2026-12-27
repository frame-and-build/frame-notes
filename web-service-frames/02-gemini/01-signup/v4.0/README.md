# 회원가입 앱 (`signup-v3`) README

## 서버 여는 방법 (빠른 시작)

실행 기준 폴더는 **`v4.0`(또는 `signup-v4`)** 루트입니다. Windows PowerShell 구버전에서는 `&&` 대신 `;`를 사용하세요.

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