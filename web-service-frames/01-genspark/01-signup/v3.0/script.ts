/**
 * 회원가입 폼 검증 스크립트 (TypeScript)
 * 컴파일: tsc script.ts --target ES2020 --lib ES2020,DOM
 */

export type FieldName = 'name' | 'email' | 'phone' | 'password' | 'password2';

const FIELD_NAMES: FieldName[] = ['name', 'email', 'phone', 'password', 'password2'];

/** 지정한 id의 요소를 가져온다. 없으면 즉시 실패(오탈자 조기 발견). */
function byId(id: string): HTMLElement {
  const node = document.getElementById(id);
  if (!node) throw new Error(`#${id} 요소를 찾을 수 없습니다.`);
  return node;
}

const inputs: Record<FieldName, HTMLInputElement> = {
  name: byId('name') as HTMLInputElement,
  email: byId('email') as HTMLInputElement,
  phone: byId('phone') as HTMLInputElement,
  password: byId('password') as HTMLInputElement,
  password2: byId('password2') as HTMLInputElement,
};

const form = byId('signupForm') as HTMLFormElement;
const donePanel = byId('donePanel');
const agreeAll = byId('agreeAll') as HTMLInputElement;
const termsError = byId('termsError');
const strengthBar = byId('strengthBar');
const strengthLabel = byId('strengthLabel');
const agreeBoxes = Array.from(document.querySelectorAll<HTMLInputElement>('.agree'));

/* ---------------- 검증 규칙 ---------------- */

/** 각 필드의 검증 규칙. 오류 메시지 또는 null(통과)을 반환한다. */
const validators: Record<FieldName, (value: string) => string | null> = {
  name: (v) => (v.trim().length >= 2 ? null : '이름을 2자 이상 입력해 주세요.'),

  email: (v) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
      ? null
      : '올바른 이메일 주소를 입력해 주세요.',

  phone: (v) =>
    /^01[016789]-\d{3,4}-\d{4}$/.test(v)
      ? null
      : '휴대폰 번호를 정확히 입력해 주세요.',

  password: (v) => {
    if (v.length < 8) return '8자 이상 입력해 주세요.';
    if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return '영문과 숫자를 함께 사용해 주세요.';
    return null;
  },

  password2: (v) => (v === inputs.password.value ? null : '비밀번호가 일치하지 않습니다.'),
};

/* ---------------- 유틸 ---------------- */

/** 숫자열을 010-1234-5678 모양으로 자동 하이픈. */
function formatPhone(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 11);
  if (d.length < 4) return d;
  if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
}

/** 비밀번호 강도 0~3점. */
function passwordScore(v: string): number {
  if (!v) return 0;
  let s = 0;
  if (v.length >= 8) s += 1;
  if (/[A-Za-z]/.test(v) && /\d/.test(v)) s += 1;
  if (v.length >= 12 || /[^A-Za-z0-9]/.test(v)) s += 1;
  return s;
}

/* ---------------- 오류 표시 ---------------- */

function fieldWrap(name: FieldName): HTMLElement {
  return inputs[name].closest('.field') as HTMLElement;
}

function showResult(name: FieldName, message: string | null): void {
  const wrap = fieldWrap(name);
  if (message) {
    wrap.classList.add('has-error');
    wrap.classList.remove('ok');
    (wrap.querySelector('.error') as HTMLElement).textContent = message;
    inputs[name].setAttribute('aria-invalid', 'true');
  } else {
    wrap.classList.remove('has-error');
    wrap.classList.add('ok');
    inputs[name].removeAttribute('aria-invalid');
  }
}

function validate(name: FieldName): boolean {
  const message = validators[name](inputs[name].value);
  showResult(name, message);
  return message === null;
}

/* ---------------- 비밀번호 강도 표시 ---------------- */

const STRENGTH_LABELS = ['', '약함', '보통', '강함'];

function updateStrength(): void {
  const score = passwordScore(inputs.password.value);
  strengthBar.dataset.level = String(score);
  strengthLabel.textContent = score === 0 ? '' : `보안 강도: ${STRENGTH_LABELS[score]}`;
}

/* ---------------- 약관 ---------------- */

const termsOk = (): boolean => agreeBoxes.every((b) => b.checked);

function hideTermsError(): void {
  termsError.classList.remove('on');
}

/* ---------------- 이벤트 연결 ---------------- */

FIELD_NAMES.forEach((name) => {
  const input = inputs[name];

  input.addEventListener('blur', () => {
    if (input.value || fieldWrap(name).classList.contains('has-error')) validate(name);
  });

  input.addEventListener('input', () => {
    // 오류 중에는 실시간으로 다시 검사해 바로 잡을 수 있게 한다.
    if (fieldWrap(name).classList.contains('has-error')) validate(name);
  });
});

inputs.phone.addEventListener('input', () => {
  inputs.phone.value = formatPhone(inputs.phone.value);
});

inputs.password.addEventListener('input', () => {
  updateStrength();
  if (inputs.password2.value) validate('password2');
});

agreeAll.addEventListener('change', () => {
  agreeBoxes.forEach((b) => (b.checked = agreeAll.checked));
  if (agreeAll.checked) hideTermsError();
});

agreeBoxes.forEach((b) =>
  b.addEventListener('change', () => {
    agreeAll.checked = termsOk();
    if (termsOk()) hideTermsError();
  }),
);

/* ---------------- 제출 ---------------- */

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const firstInvalid = FIELD_NAMES.find((n) => !validate(n));
  const agreed = termsOk();
  termsError.classList.toggle('on', !agreed);

  if (firstInvalid) {
    inputs[firstInvalid].focus();
    return;
  }
  if (!agreed) {
    agreeBoxes[0].focus();
    return;
  }

  form.hidden = true;
  donePanel.hidden = false;
  byId('doneEmail').textContent = `${inputs.email.value} 계정의 가입을 진행합니다.`;
  (donePanel.querySelector('h2') as HTMLElement).focus();
});
