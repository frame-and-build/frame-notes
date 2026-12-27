import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { FilmWindowEditor } from "./components/FilmWindowEditor";

type TextField = "name" | "email" | "password";
type FieldName = TextField | "agree";
type RuleKey = "len" | "mix" | "sym";

interface SignupPayload {
  name: string;
  email: string;
  password: string;
  agree: boolean;
}

interface SignupResult {
  memberNo: string;
}

const API_BASE = "http://localhost:4000";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const SUBMIT_LABEL = "가입하고 첫 롤 맡기기";

const PASSWORD_RULES: Record<RuleKey, (value: string) => boolean> = {
  len: (value) => value.length >= 8,
  mix: (value) => /[A-Za-z]/.test(value) && /\d/.test(value),
  sym: (value) => /[^A-Za-z0-9\s]/.test(value),
};

const MESSAGE = {
  nameRequired: "이름을 입력해 주세요.",
  nameShort: "이름은 두 글자 이상 입력해 주세요.",
  emailRequired: "이메일을 입력해 주세요.",
  emailInvalid: "이메일 형식을 확인해 주세요. 예: hello@hyeonsangso.kr",
  passwordRequired: "비밀번호를 입력해 주세요.",
  passwordWeak: "아래 비밀번호 규칙을 모두 채워 주세요.",
  agreeRequired: "가입하려면 약관에 동의해 주세요.",
  generic: "가입을 마치지 못했습니다. 잠시 후 다시 시도해 주세요.",
} as const;

function getFieldError(
  name: FieldName,
  values: SignupPayload
): string {
  switch (name) {
    case "name": {
      const trimmed = values.name.trim();
      if (!trimmed) return MESSAGE.nameRequired;
      return trimmed.length < 2 ? MESSAGE.nameShort : "";
    }
    case "email": {
      const trimmed = values.email.trim();
      if (!trimmed) return MESSAGE.emailRequired;
      return EMAIL_PATTERN.test(trimmed) ? "" : MESSAGE.emailInvalid;
    }
    case "password": {
      if (!values.password) return MESSAGE.passwordRequired;
      const strong = (Object.keys(PASSWORD_RULES) as RuleKey[]).every((key) =>
        PASSWORD_RULES[key](values.password)
      );
      return strong ? "" : MESSAGE.passwordWeak;
    }
    case "agree":
      return values.agree ? "" : MESSAGE.agreeRequired;
    default:
      return "";
  }
}

async function submitSignup(payload: SignupPayload): Promise<SignupResult> {
  try {
    const response = await fetch(`${API_BASE}/api/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (response.ok) {
      return (await response.json()) as SignupResult;
    }
  } catch {
    // 백엔드 /api/signup 미구현 시 데모 접수번호로 폴백
  }

  await new Promise((resolve) => window.setTimeout(resolve, 1300));
  const number = Math.floor(Math.random() * 9000) + 1000;
  return { memberNo: `HS-24-${number}` };
}

export function App() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);

  const [touched, setTouched] = useState<Record<FieldName, boolean>>({
    name: false,
    email: false,
    password: false,
    agree: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [feedbackTone, setFeedbackTone] = useState<"info" | "error">("info");
  const [ticket, setTicket] = useState<{
    memberNo: string;
    name: string;
    email: string;
  } | null>(null);

  const [editorOpen, setEditorOpen] = useState(true);
  const [shutterFired, setShutterFired] = useState(false);

  const pwToggleRef = useRef<HTMLButtonElement | null>(null);
  const resetBtnRef = useRef<HTMLButtonElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const passwordInputRef = useRef<HTMLInputElement | null>(null);
  const agreeInputRef = useRef<HTMLInputElement | null>(null);

  const payload: SignupPayload = useMemo(
    () => ({ name, email, password, agree }),
    [name, email, password, agree]
  );

  const errors: Record<FieldName, string> = useMemo(
    () => ({
      name: getFieldError("name", payload),
      email: getFieldError("email", payload),
      password: getFieldError("password", payload),
      agree: getFieldError("agree", payload),
    }),
    [payload]
  );

  const validFrames = useMemo(() => {
    let count = 0;
    if (errors.name === "") count += 1;
    if (errors.email === "") count += 1;
    if (errors.password === "") count += 1;
    if (agree) count += 1;
    return count;
  }, [errors, agree]);

  useEffect(() => {
    if (!shutterFired) return;
    const timer = window.setTimeout(() => setShutterFired(false), 760);
    return () => window.clearTimeout(timer);
  }, [shutterFired]);

  function markTouched(field: FieldName) {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }

  function handleBlur(field: TextField, relatedTarget: EventTarget | null) {
    if (relatedTarget && pwToggleRef.current?.contains(relatedTarget as Node)) {
      return;
    }
    markTouched(field);
  }

  function focusField(field: FieldName) {
    const map: Record<FieldName, HTMLInputElement | null> = {
      name: nameInputRef.current,
      email: emailInputRef.current,
      password: passwordInputRef.current,
      agree: agreeInputRef.current,
    };
    map[field]?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setFeedback("");
    setFeedbackTone("info");
    setTouched({ name: true, email: true, password: true, agree: true });

    const order: FieldName[] = ["name", "email", "password", "agree"];
    const firstInvalid = order.find((field) => errors[field] !== "");
    if (firstInvalid) {
      focusField(firstInvalid);
      return;
    }

    setSubmitting(true);
    try {
      const trimmedName = name.trim();
      const trimmedEmail = email.trim();
      const result = await submitSignup({
        name: trimmedName,
        email: trimmedEmail,
        password,
        agree,
      });

      setTicket({
        memberNo: result.memberNo,
        name: trimmedName,
        email: trimmedEmail,
      });
      setShutterFired(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.setTimeout(() => resetBtnRef.current?.focus({ preventScroll: true }), 0);
    } catch {
      setFeedback(MESSAGE.generic);
      setFeedbackTone("error");
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setName("");
    setEmail("");
    setPassword("");
    setAgree(false);
    setTouched({ name: false, email: false, password: false, agree: false });
    setShowPassword(false);
    setFeedback("");
    setFeedbackTone("info");
    setTicket(null);
    window.setTimeout(() => nameInputRef.current?.focus({ preventScroll: true }), 0);
  }

  function handleSsoClick(provider: "google" | "kakao") {
    const label = provider === "google" ? "Google" : "카카오";
    setFeedback(`${label} 계정 연결은 아직 준비 중입니다. 지금은 이메일로 가입해 주세요.`);
    setFeedbackTone("info");
  }

  return (
    <main className="split">
      {/* 왼쪽: 필름 프레임 + film-window.webp 편집기 */}
      <section className="plate" aria-label="현상소 24 소개 및 필름 편집">
        <header className="plate__top">
          <a
            className="logotype"
            href="#top"
            aria-label="현상소 24 홈"
            onClick={(e) => e.preventDefault()}
          >
            <span className="logotype__dot" aria-hidden="true" />
            현상소 24
          </a>
          <button
            type="button"
            className="ghost"
            onClick={() => setEditorOpen((prev) => !prev)}
          >
            {editorOpen ? "편집기 닫기" : "필름 수정 열기"}
          </button>
        </header>

        {editorOpen ? (
          <FilmWindowEditor />
        ) : (
          <img
            className="plate__photo"
            src="http://localhost:4000/assets/film-window.webp"
            alt="유리창 너머로 흐릿하게 비치는 사람의 모습"
            width={900}
            height={1340}
          />
        )}

        <div className="plate__veil" aria-hidden="true" />

        <div className="plate__copy">
          <p className="eyebrow">MEMBERSHIP — 2026</p>
          <h1 className="plate__title">
            당신의 필름을 <br />
            기다리는 암실이 <br />
            있습니다.
          </h1>
          <p className="plate__lede">
            가입하면 첫 현상 1롤이 무료, 매달 스캔 크레딧 12장이 따라옵니다.
          </p>
        </div>

        <p className="plate__edge" aria-hidden="true">
          HYEONSANGSO 24 · 5063 · FRAME 24A ▸
        </p>
        <div className="filmrail" aria-hidden="true" />
        <div
          className={`shutter${shutterFired ? " is-fired" : ""}`}
          id="shutter"
          aria-hidden="true"
        />
      </section>

      {/* 오른쪽: 가입 폼 / 접수증 */}
      <section className="desk" aria-labelledby="formTitle">
        <div className="desk__inner">
          <div className="counter">
            <span className="counter__label">FRAME</span>
            <span className="counter__num" aria-hidden="true">
              {String(validFrames).padStart(2, "0")}/04
            </span>
            <div
              className="counter__track"
              id="frameTrack"
              role="progressbar"
              aria-label="가입 진행도"
              aria-valuemin={0}
              aria-valuemax={4}
              aria-valuenow={validFrames}
            >
              {[0, 1, 2, 3].map((index) => (
                <span key={index} className={index < validFrames ? "is-on" : ""} />
              ))}
            </div>
          </div>

          {!ticket ? (
            <div id="formWrap">
              <header className="desk__head">
                <p className="eyebrow">JOIN THE LAB</p>
                <h2 className="desk__title" id="formTitle">
                  멤버십 가입
                </h2>
                <p className="desk__alt">
                  이미 회원이신가요?{" "}
                  <a className="link" href="#login" onClick={(e) => e.preventDefault()}>
                    로그인
                  </a>
                </p>
              </header>

              <div className="sso">
                <button
                  className="sso__btn"
                  type="button"
                  onClick={() => handleSsoClick("google")}
                >
                  Google 계정으로 계속
                </button>
                <button
                  className="sso__btn"
                  type="button"
                  onClick={() => handleSsoClick("kakao")}
                >
                  카카오 계정으로 계속
                </button>
              </div>

              <div className="rule">
                <span>또는 이메일로 가입</span>
              </div>

              <form className="form" id="signupForm" noValidate onSubmit={handleSubmit}>
                <div
                  className={`field${touched.name && errors.name ? " is-invalid" : ""}`}
                  data-field="name"
                >
                  <label className="field__label" htmlFor="name">
                    <span>이름</span>
                    <span className="field__num" aria-hidden="true">
                      01
                    </span>
                  </label>
                  <div className="field__control">
                    <input
                      ref={nameInputRef}
                      className="field__input"
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="예: 김하늘"
                      value={name}
                      aria-invalid={touched.name && errors.name ? "true" : "false"}
                      onChange={(e) => setName(e.target.value)}
                      onBlur={(e) => handleBlur("name", e.relatedTarget)}
                    />
                  </div>
                  <p className="field__msg" id="nameMsg" aria-live="polite">
                    {touched.name ? errors.name : ""}
                  </p>
                </div>

                <div
                  className={`field${touched.email && errors.email ? " is-invalid" : ""}`}
                  data-field="email"
                >
                  <label className="field__label" htmlFor="email">
                    <span>이메일</span>
                    <span className="field__num" aria-hidden="true">
                      02
                    </span>
                  </label>
                  <div className="field__control">
                    <input
                      ref={emailInputRef}
                      className="field__input"
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="hello@hyeonsangso.kr"
                      value={email}
                      aria-invalid={touched.email && errors.email ? "true" : "false"}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={(e) => handleBlur("email", e.relatedTarget)}
                    />
                  </div>
                  <p className="field__msg" id="emailMsg" aria-live="polite">
                    {touched.email ? errors.email : ""}
                  </p>
                </div>

                <div
                  className={`field${
                    touched.password && errors.password ? " is-invalid" : ""
                  }`}
                  data-field="password"
                >
                  <label className="field__label" htmlFor="password">
                    <span>비밀번호</span>
                    <span className="field__num" aria-hidden="true">
                      03
                    </span>
                  </label>
                  <div className="field__control">
                    <input
                      ref={passwordInputRef}
                      className="field__input"
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="········"
                      aria-describedby="pwRules"
                      value={password}
                      aria-invalid={touched.password && errors.password ? "true" : "false"}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={(e) => handleBlur("password", e.relatedTarget)}
                    />
                    <button
                      ref={pwToggleRef}
                      className="pw-toggle"
                      type="button"
                      id="pwToggle"
                      aria-controls="password"
                      aria-pressed={showPassword}
                      onClick={() => {
                        setShowPassword((prev) => !prev);
                        passwordInputRef.current?.focus();
                      }}
                    >
                      {showPassword ? "숨기기" : "보기"}
                    </button>
                  </div>
                  <ul className="pw-rules" id="pwRules" aria-label="비밀번호 규칙">
                    {(
                      [
                        ["len", "8자 이상"],
                        ["mix", "영문 + 숫자"],
                        ["sym", "기호 1개 이상"],
                      ] as const
                    ).map(([ruleKey, label]) => {
                      const passed =
                        password.length > 0 && PASSWORD_RULES[ruleKey](password);
                      return (
                        <li key={ruleKey} data-rule={ruleKey} className={passed ? "is-on" : ""}>
                          {label}
                        </li>
                      );
                    })}
                  </ul>
                  <p className="field__msg" id="passwordMsg" aria-live="polite">
                    {touched.password ? errors.password : ""}
                  </p>
                </div>

                <div
                  className={`field field--check${
                    touched.agree && errors.agree ? " is-invalid" : ""
                  }`}
                  data-field="agree"
                >
                  <label className="check">
                    <input
                      ref={agreeInputRef}
                      type="checkbox"
                      id="agree"
                      name="agree"
                      checked={agree}
                      aria-invalid={touched.agree && errors.agree ? "true" : "false"}
                      onChange={(e) => {
                        setAgree(e.target.checked);
                        markTouched("agree");
                      }}
                    />
                    <span className="check__box" aria-hidden="true" />
                    <span className="check__text">
                      [필수]{" "}
                      <a className="link" href="#terms" onClick={(e) => e.preventDefault()}>
                        이용약관
                      </a>
                      과{" "}
                      <a className="link" href="#privacy" onClick={(e) => e.preventDefault()}>
                        개인정보 처리방침
                      </a>
                      에 동의합니다
                    </span>
                  </label>
                  <p className="field__msg" id="agreeMsg" aria-live="polite">
                    {touched.agree ? errors.agree : ""}
                  </p>
                </div>

                <p
                  className={`form__feedback${feedbackTone === "error" ? " is-error" : ""}`}
                  id="formFeedback"
                  role="status"
                  aria-live="polite"
                >
                  {feedback}
                </p>

                <button
                  className={`submit${submitting ? " is-loading" : ""}`}
                  type="submit"
                  id="submitBtn"
                  disabled={submitting}
                  aria-busy={submitting}
                >
                  <span className="submit__label" id="submitLabel">
                    {submitting ? "가입 처리 중…" : SUBMIT_LABEL}
                  </span>
                  <span className="submit__spinner" aria-hidden="true" />
                </button>
              </form>
            </div>
          ) : (
            <section className="ticket" id="ticket" aria-labelledby="ticketTitle">
              <p className="eyebrow">RECEIVED — 접수 완료</p>
              <h2 className="ticket__title" id="ticketTitle">
                가입이 끝났습니다.
              </h2>
              <p className="ticket__lede">
                첫 롤을 들고 오시면 현상비는 저희가 냅니다. 회원번호는 매장 접수 때 말씀해
                주세요.
              </p>

              <dl className="ticket__rows">
                <div>
                  <dt>회원번호</dt>
                  <dd className="is-mono" id="ticketNo">
                    {ticket.memberNo}
                  </dd>
                </div>
                <div>
                  <dt>이름</dt>
                  <dd id="ticketName">{ticket.name}</dd>
                </div>
                <div>
                  <dt>이메일</dt>
                  <dd id="ticketEmail">{ticket.email}</dd>
                </div>
                <div>
                  <dt>발급 크레딧</dt>
                  <dd>스캔 12장</dd>
                </div>
              </dl>

              <div className="ticket__barcode" aria-hidden="true" />

              <div className="ticket__actions">
                <button
                  ref={resetBtnRef}
                  className="ghost"
                  type="button"
                  id="resetBtn"
                  onClick={handleReset}
                >
                  다른 이메일로 다시 가입
                </button>
                <p className="ticket__demo">
                  LOCAL FALLBACK · /api/signup 미연결 시 데모 번호 발급
                </p>
              </div>
            </section>
          )}
        </div>
      </section>
    </main>
  );
}

export default App;