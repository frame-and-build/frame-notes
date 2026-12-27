import type { PasswordScore, ValidationResult } from '../types/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

export const STRENGTH_LABELS: Record<0 | 1 | 2 | 3 | 4, string> = {
    0: '강도 —',
    1: '매우 약함',
    2: '보통',
    3: '강함',
    4: '매우 강함',
};

export function checkName(v: string): ValidationResult {
    const t = v.trim();
    if (!t) return { ok: false, msg: '이름을 입력해 주세요.' };
    if (t.length < 2) return { ok: false, msg: '이름은 2자 이상이어야 합니다.' };   
    if (t.length > 30) return { ok: false, msg: '이름은 30자 이하로 입력해 주세요.' };
    return { ok: true, msg: '사용 가능한 이름입니다.' };
}

export function checkEmail(v: string): ValidationResult {
    const t = v.trim();
    if (!t) return { ok: false, msg: '이메일을 입력해 주세요.' };
    if (!EMAIL_RE.test(t)) return { ok: false, msg: '이메일 형식이 올바르지 않습니다.' };
    return { ok: true, msg: '사용 가능한 이메일 형식입니다.' };    
}