"use strict";
/* ---------------------------------------------------------------------------
   현상소 24 — 멤버십 가입 폼
   프레임워크 없는 순수 TypeScript.
   컴파일:  npx tsc script.ts --target ES2020 --lib ES2020,DOM --strict
   결과물 script.js는 <script src="script.js" defer> 로 불러옵니다(모듈 아님).
   --------------------------------------------------------------------------- */
(() => {
    "use strict";
    /* ── constants ─────────────────────────────────────────── */
    const TEXT_FIELDS = ["name", "email", "password"];
    const ALL_FIELDS = ["name", "email", "password", "agree"];
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
    const SUBMIT_LABEL = "가입하고 첫 롤 맡기기";
    const PASSWORD_RULES = {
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
    };
    /* ── DOM ───────────────────────────────────────────────── */
    function must(id) {
        const node = document.getElementById(id);
        if (!node)
            throw new Error(`[현상소 24] #${id} 요소를 찾을 수 없습니다.`);
        return node;
    }
    const form = must("signupForm");
    const formWrap = must("formWrap");
    const ticket = must("ticket");
    const shutter = must("shutter");
    const frameNow = must("frameNow");
    const frameTrack = must("frameTrack");
    const frameSegments = Array.from(frameTrack.children);
    const feedback = must("formFeedback");
    const submitBtn = must("submitBtn");
    const submitLabel = must("submitLabel");
    const pwToggle = must("pwToggle");
    const rulesList = must("pwRules");
    const ruleItems = Array.from(rulesList.querySelectorAll("li[data-rule]"));
    const resetBtn = must("resetBtn");
    const ticketNo = must("ticketNo");
    const ticketName = must("ticketName");
    const ticketEmail = must("ticketEmail");
    const input = {
        name: must("name"),
        email: must("email"),
        password: must("password"),
    };
    const agree = must("agree");
    /* ── state ─────────────────────────────────────────────── */
    const touched = {
        name: false,
        email: false,
        password: false,
        agree: false,
    };
    let submitting = false;
    /* ── validation ────────────────────────────────────────── */
    function controlOf(name) {
        return name === "agree" ? agree : input[name];
    }
    function isPasswordStrong(value) {
        return Object.keys(PASSWORD_RULES).every((key) => PASSWORD_RULES[key](value));
    }
    function fieldError(name) {
        switch (name) {
            case "name": {
                const value = input.name.value.trim();
                if (!value)
                    return MESSAGE.nameRequired;
                return value.length < 2 ? MESSAGE.nameShort : "";
            }
            case "email": {
                const value = input.email.value.trim();
                if (!value)
                    return MESSAGE.emailRequired;
                return EMAIL_PATTERN.test(value) ? "" : MESSAGE.emailInvalid;
            }
            case "password": {
                const value = input.password.value;
                if (!value)
                    return MESSAGE.passwordRequired;
                return isPasswordStrong(value) ? "" : MESSAGE.passwordWeak;
            }
            case "agree":
                return agree.checked ? "" : MESSAGE.agreeRequired;
            default:
                return "";
        }
    }
    /* ── render ────────────────────────────────────────────── */
    function paintField(name) {
        const field = form.querySelector(`[data-field="${name}"]`);
        const message = document.getElementById(`${name}Msg`);
        const error = fieldError(name);
        const show = touched[name] && error !== "";
        field?.classList.toggle("is-invalid", show);
        if (message)
            message.textContent = show ? error : "";
        controlOf(name).setAttribute("aria-invalid", show ? "true" : "false");
    }
    /** 유효한 항목 수를 필름 프레임 수(00–04)로 읽는다. */
    function countValidFrames() {
        let count = 0;
        for (const name of TEXT_FIELDS) {
            if (fieldError(name) === "")
                count += 1;
        }
        if (agree.checked)
            count += 1;
        return count;
    }
    function paintCounter() {
        const count = countValidFrames();
        frameNow.textContent = String(count).padStart(2, "0");
        frameTrack.setAttribute("aria-valuenow", String(count));
        frameSegments.forEach((segment, index) => {
            segment.classList.toggle("is-on", index < count);
        });
    }
    function paintRules() {
        const value = input.password.value;
        ruleItems.forEach((item) => {
            const key = item.dataset.rule;
            const passed = key !== undefined && value.length > 0 && PASSWORD_RULES[key](value);
            item.classList.toggle("is-on", passed);
        });
    }
    function setFeedback(text, tone = "info") {
        feedback.textContent = text;
        feedback.classList.toggle("is-error", tone === "error");
    }
    function setSubmitting(on) {
        submitting = on;
        submitBtn.disabled = on;
        submitBtn.classList.toggle("is-loading", on);
        submitBtn.setAttribute("aria-busy", String(on));
        submitLabel.textContent = on ? "가입 처리 중…" : SUBMIT_LABEL;
    }
    function fireShutter() {
        shutter.classList.remove("is-fired");
        void shutter.offsetWidth; // 같은 애니메이션을 다시 재생시키기 위한 리플로우
        shutter.classList.add("is-fired");
    }
    function showTicket(result) {
        ticketNo.textContent = result.memberNo;
        ticketName.textContent = input.name.value.trim();
        ticketEmail.textContent = input.email.value.trim();
        formWrap.hidden = true;
        ticket.hidden = false;
        setFeedback("");
        paintCounter();
        fireShutter();
        window.scrollTo({ top: 0, behavior: "smooth" });
        resetBtn.focus({ preventScroll: true });
    }
    function resetForm() {
        form.reset();
        ALL_FIELDS.forEach((name) => {
            touched[name] = false;
            paintField(name);
        });
        input.password.type = "password";
        pwToggle.textContent = "보기";
        pwToggle.setAttribute("aria-pressed", "false");
        paintRules();
        paintCounter();
        setFeedback("");
        ticket.hidden = true;
        formWrap.hidden = false;
        input.name.focus({ preventScroll: true });
    }
    /* ── network ───────────────────────────────────────────── */
    function wait(ms) {
        return new Promise((resolve) => window.setTimeout(resolve, ms));
    }
    /**
     * 데모에서는 1.3초 뒤 회원번호를 만들어 돌려주는 가짜 요청입니다.
     * 실제 서비스로 옮길 때는 아래 주석을 풀고 wait() 두 줄을 지우세요.
     */
    async function submitSignup(payload) {
        // const response = await fetch("/api/signup", {
        //   method: "POST",
        //   headers: { "Content-Type": "application/json" },
        //   body: JSON.stringify(payload),
        // });
        // if (!response.ok) throw new Error("signup_failed");
        // return (await response.json()) as SignupResult;
        void payload;
        await wait(1300);
        const number = Math.floor(Math.random() * 9000) + 1000;
        return { memberNo: `HS-24-${number}` };
    }
    async function handleSubmit() {
        setSubmitting(true);
        try {
            const result = await submitSignup({
                name: input.name.value.trim(),
                email: input.email.value.trim(),
                password: input.password.value,
                agree: agree.checked,
            });
            showTicket(result);
        }
        catch {
            setFeedback(MESSAGE.generic, "error");
        }
        finally {
            setSubmitting(false);
        }
    }
    /* ── events ────────────────────────────────────────────── */
    TEXT_FIELDS.forEach((name) => {
        const node = input[name];
        node.addEventListener("input", () => {
            if (name === "password")
                paintRules();
            if (touched[name])
                paintField(name);
            paintCounter();
        });
        node.addEventListener("blur", (event) => {
            // '보기' 버튼을 누르려고 포커스를 옮기는 경우는 오류를 띄우지 않는다.
            const next = event.relatedTarget;
            if (next && pwToggle.contains(next))
                return;
            touched[name] = true;
            paintField(name);
        });
    });
    agree.addEventListener("change", () => {
        touched.agree = true;
        paintField("agree");
        paintCounter();
    });
    pwToggle.addEventListener("click", () => {
        const reveal = input.password.type === "password";
        input.password.type = reveal ? "text" : "password";
        pwToggle.textContent = reveal ? "숨기기" : "보기";
        pwToggle.setAttribute("aria-pressed", String(reveal));
        input.password.focus();
    });
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (submitting)
            return;
        setFeedback("");
        ALL_FIELDS.forEach((name) => {
            touched[name] = true;
            paintField(name);
        });
        const firstInvalid = ALL_FIELDS.find((name) => fieldError(name) !== "");
        if (firstInvalid) {
            controlOf(firstInvalid).focus();
            return;
        }
        void handleSubmit();
    });
    resetBtn.addEventListener("click", resetForm);
    document.querySelectorAll(".sso__btn").forEach((button) => {
        button.addEventListener("click", () => {
            const provider = button.dataset.provider === "google" ? "Google" : "카카오";
            setFeedback(`${provider} 계정 연결은 아직 준비 중입니다. 지금은 이메일로 가입해 주세요.`);
        });
    });
    // 데모용 자리표시 링크(#)가 페이지 맨 위로 튀지 않게 막는다.
    document.querySelectorAll('a[href="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (event) => event.preventDefault());
    });
    /* ── init ──────────────────────────────────────────────── */
    paintRules();
    paintCounter();
})();
