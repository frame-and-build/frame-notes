import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: ['http://localhost:5173', `http://localhost:${PORT}`] }));
app.use(express.json());

// 메모리 임시 저장소 (실서비스 시 PostgreSQL 등으로 교체)
const users = [];

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, link: `http://localhost:${PORT}` });
});

app.post('/api/signup', (req, res) => {
  const { name, email, phone, password, agreedTerms } = req.body ?? {};

  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ message: '이름을 2자 이상 입력해 주세요.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim())) {
    return res.status(400).json({ message: '올바른 이메일 주소를 입력해 주세요.' });
  }
  if (!/^01[016789]-\d{3,4}-\d{4}$/.test(String(phone || ''))) {
    return res.status(400).json({ message: '휴대폰 번호를 정확히 입력해 주세요.' });
  }
  if (
    String(password || '').length < 8 ||
    !/[A-Za-z]/.test(password) ||
    !/\d/.test(password)
  ) {
    return res.status(400).json({ message: '비밀번호는 8자 이상, 영문/숫자를 포함해 주세요.' });
  }
  if (!agreedTerms) {
    return res.status(400).json({ message: '필수 약관에 모두 동의해 주세요.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  if (users.some((u) => u.email === normalizedEmail)) {
    return res.status(409).json({ message: '이미 가입된 이메일입니다.' });
  }

  users.push({
    name: String(name).trim(),
    email: normalizedEmail,
    phone,
    createdAt: new Date().toISOString(),
  });

  return res.status(201).json({
    ok: true,
    email: normalizedEmail,
    message: '가입 서식이 접수되었습니다.',
  });
});

// React 빌드 산출물(client/dist)이 있으면 단일 링크로 함께 서빙
const distDir = path.resolve(__dirname, '../client/dist');
app.use(express.static(distDir));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) {
      res.status(200).send(
        `API 서버 실행 중입니다. 개발 화면은 <a href="http://localhost:5173">http://localhost:5173</a> 에서 여세요.`,
      );
    }
  });
});

app.listen(PORT, () => {
  console.log(`서버 링크: http://localhost:${PORT}`);
});