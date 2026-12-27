import { FormEvent, useMemo, useRef, useState } from 'react';

type FieldName = 'name' | 'email' | 'phone' | 'password' | 'password2';
const FIELD_NAMES: FieldName[] = ['name', 'email', 'phone', 'password', 'password2'];

type FormValues = Record<FieldName, string>;
type FieldErrors = Partial<Record<FieldName, string>>;
type TouchedMap = Partial<Record<FieldName, boolean>>;

const STRENGTH_LABELS = ['', '약함', '보통', '강함'];

function formatPhone(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 11);
  if (d.length < 4) return d;
  if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
}

function passwordScore(v: string): number {
  if (!v) return 0;
  let s = 0;
  if (v.length >= 8) s += 1;
  if (/[A-Za-z]/.test(v) && /\d/.test(v)) s += 1;
  if (v.length >= 12 || /[^A-Za-z0-9]/.test(v)) s += 1;
  return s;
}

function validateField(name: FieldName, values: FormValues): string | null {
  const v = values[name];
  switch (name) {
    case 'name':
      return v.trim().length >= 2 ? null : '이름을 2자 이상 입력해 주세요.';
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
        ? null
        : '올바른 이메일 주소를 입력해 주세요.';
    case 'phone':
      return /^01[016789]-\d{3,4}-\d{4}$/.test(v)
        ? null
        : '휴대폰 번호를 정확히 입력해 주세요.';
    case 'password':
      if (v.length < 8) return '8자 이상 입력해 주세요.';
      if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return '영문과 숫자를 함께 사용해 주세요.';
      return null;
    case 'password2':
      return v === values.password ? null : '비밀번호가 일치하지 않습니다.';
  }
}

export default function App() {
  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    phone: '',
    password: '',
    password2: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<TouchedMap>({});
  const [terms, setTerms] = useState({ terms: false, privacy: false, age: false });
  const [termsError, setTermsError] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [doneEmail, setDoneEmail] = useState<string | null>(null);

  const inputRefs = useRef<Record<FieldName, HTMLInputElement | null>>({
    name: null,
    email: null,
    phone: null,
    password: null,
    password2: null,
  });
  const firstTermRef = useRef<HTMLInputElement | null>(null);
  const doneHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const agreeAll = terms.terms && terms.privacy && terms.age;
  const score = useMemo(() => passwordScore(values.password), [values.password]);

  function runValidate(name: FieldName, nextValues: FormValues = values): boolean {
    const msg = validateField(name, nextValues);
    setErrors((prev) => ({ ...prev, [name]: msg ?? undefined }));
    return msg === null;
  }

  function handleChange(name: FieldName, rawValue: string) {
    const nextValue = name === 'phone' ? formatPhone(rawValue) : rawValue;
    const nextValues = { ...values, [name]: nextValue };
    setValues(nextValues);
    setServerError(null);

    if (errors[name]) {
      runValidate(name, nextValues);
    }
    if (name === 'password' && nextValues.password2) {
      runValidate('password2', nextValues);
    }
  }

  function handleBlur(name: FieldName) {
    setTouched((prev) => ({ ...prev, [name]: true }));
    if (values[name] || errors[name]) {
      runValidate(name);
    }
  }

  function toggleAllTerms(checked: boolean) {
    setTerms({ terms: checked, privacy: checked, age: checked });
    if (checked) setTermsError(false);
  }

  function toggleSingleTerm(key: keyof typeof terms, checked: boolean) {
    const next = { ...terms, [key]: checked };
    setTerms(next);
    if (next.terms && next.privacy && next.age) setTermsError(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);

    const nextErrors: FieldErrors = {};
    let firstInvalid: FieldName | null = null;

    for (const name of FIELD_NAMES) {
      const msg = validateField(name, values);
      if (msg) {
        nextErrors[name] = msg;
        if (!firstInvalid) firstInvalid = name;
      }
    }
    setErrors(nextErrors);
    setTouched({ name: true, email: true, phone: true, password: true, password2: true });

    const agreed = agreeAll;
    setTermsError(!agreed);

    if (firstInvalid) {
      inputRefs.current[firstInvalid]?.focus();
      return;
    }
    if (!agreed) {
      firstTermRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: values.phone,
          password: values.password,
          agreedTerms: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.message || '가입 처리 중 오류가 발생했습니다.');
        return;
      }
      setDoneEmail(data.email || values.email);
      queueMicrotask(() => doneHeadingRef.current?.focus());
    } catch {
      setServerError('서버에 연결할 수 없습니다. Node.js 서버 실행 상태를 확인해 주세요.');
    } finally {
      setSubmitting(false);
    }
  }

  function fieldClass(name: FieldName): string {
    if (errors[name]) return 'field has-error';
    if (touched[name] && values[name]) return 'field ok';
    return 'field';
  }

  return (
    <main className="sheet">
      <header className="sheet__head">
        <p className="eyebrow">신규 회원 서식 · A-01</p>
        <h1>회원가입</h1>
        <p className="lead">3분이면 끝납니다. 입력한 정보는 아래 동의한 약관의 목적대로만 사용합니다.</p>
      </header>

      {doneEmail ? (
        <section className="done" aria-live="polite">
          <div className="seal">가입<br />접수</div>
          <h2 ref={doneHeadingRef} tabIndex={-1}>서식이 접수되었습니다</h2>
          <p id="doneEmail">{doneEmail} 계정의 가입을 진행합니다.</p>
          <p className="hint">입력하신 이메일로 인증 메일을 보냈습니다. 메일함에서 인증을 완료해 주세요.</p>
        </section>
      ) : (
        <form id="signupForm" onSubmit={handleSubmit} noValidate>
          <section className="block" aria-labelledby="t-basic">
            <h2 className="block__title" id="t-basic">
              <span className="block__num" aria-hidden="true">1</span>기본 정보
            </h2>

            <div className={fieldClass('name')}>
              <label htmlFor="name" className="req">이름</label>
              <input
                ref={(el) => { inputRefs.current.name = el; }}
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="홍길동"
                value={values.name}
                aria-invalid={errors.name ? 'true' : undefined}
                onChange={(e) => handleChange('name', e.target.value)}
                onBlur={() => handleBlur('name')}
              />
              <p className="error" role="alert">{errors.name ?? ''}</p>
            </div>

            <div className={fieldClass('email')}>
              <label htmlFor="email" className="req">이메일</label>
              <input
                ref={(el) => { inputRefs.current.email = el; }}
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={values.email}
                aria-invalid={errors.email ? 'true' : undefined}
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
              />
              <p className="hint">로그인 아이디로 사용됩니다.</p>
              <p className="error" role="alert">{errors.email ?? ''}</p>
            </div>

            <div className={fieldClass('phone')}>
              <label htmlFor="phone" className="req">휴대폰 번호</label>
              <input
                ref={(el) => { inputRefs.current.phone = el; }}
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="numeric"
                placeholder="010-1234-5678"
                value={values.phone}
                aria-invalid={errors.phone ? 'true' : undefined}
                onChange={(e) => handleChange('phone', e.target.value)}
                onBlur={() => handleBlur('phone')}
              />
              <p className="hint">숫자만 입력해도 하이픈이 붙습니다.</p>
              <p className="error" role="alert">{errors.phone ?? ''}</p>
            </div>
          </section>

          <section className="block" aria-labelledby="t-pw">
            <h2 className="block__title" id="t-pw">
              <span className="block__num" aria-hidden="true">2</span>비밀번호
            </h2>

            <div className={fieldClass('password')}>
              <label htmlFor="password" className="req">비밀번호</label>
              <input
                ref={(el) => { inputRefs.current.password = el; }}
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={values.password}
                aria-invalid={errors.password ? 'true' : undefined}
                onChange={(e) => handleChange('password', e.target.value)}
                onBlur={() => handleBlur('password')}
              />
              <p className="hint">8자 이상, 영문과 숫자를 함께 사용해 주세요.</p>
              <div className="strength" data-level={String(score)} aria-hidden="true">
                <i /><i /><i />
              </div>
              <p className="strength-label">
                {score === 0 ? '' : `보안 강도: ${STRENGTH_LABELS[score]}`}
              </p>
              <p className="error" role="alert">{errors.password ?? ''}</p>
            </div>

            <div className={fieldClass('password2')}>
              <label htmlFor="password2" className="req">비밀번호 확인</label>
              <input
                ref={(el) => { inputRefs.current.password2 = el; }}
                id="password2"
                name="password2"
                type="password"
                autoComplete="new-password"
                value={values.password2}
                aria-invalid={errors.password2 ? 'true' : undefined}
                onChange={(e) => handleChange('password2', e.target.value)}
                onBlur={() => handleBlur('password2')}
              />
              <p className="error" role="alert">{errors.password2 ?? ''}</p>
            </div>
          </section>

          <section className="block" aria-labelledby="t-terms">
            <h2 className="block__title" id="t-terms">
              <span className="block__num" aria-hidden="true">3</span>약관 동의
            </h2>

            <label className="check agree-all">
              <input
                type="checkbox"
                checked={agreeAll}
                onChange={(e) => toggleAllTerms(e.target.checked)}
              />
              <span>전체 동의</span>
            </label>
            <label className="check">
              <input
                ref={firstTermRef}
                type="checkbox"
                checked={terms.terms}
                onChange={(e) => toggleSingleTerm('terms', e.target.checked)}
              />
              <span>이용약관 동의 <em className="req-inline">(필수)</em></span>
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={terms.privacy}
                onChange={(e) => toggleSingleTerm('privacy', e.target.checked)}
              />
              <span>개인정보 수집·이용 동의 <em className="req-inline">(필수)</em></span>
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={terms.age}
                onChange={(e) => toggleSingleTerm('age', e.target.checked)}
              />
              <span>만 14세 이상입니다 <em className="req-inline">(필수)</em></span>
            </label>
            <p className={`error${termsError ? ' on' : ''}`} role="alert">
              필수 약관에 모두 동의해 주세요.
            </p>
          </section>

          {serverError && (
            <p className="error on" role="alert">
              {serverError}
            </p>
          )}

          <button type="submit" className="stamp-btn" disabled={submitting}>
            {submitting ? '접수 중...' : '제출하고 가입하기'}
          </button>
          <p className="foot">
            이미 계정이 있으신가요? <a href="/login">로그인하기</a>
          </p>
        </form>
      )}
    </main>
  );
}