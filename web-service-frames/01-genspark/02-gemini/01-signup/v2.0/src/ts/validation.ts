import type { FieldFlags, FieldName, SignupValues, StrengthLevel } from './types';

export const FIELD_ORDER: FieldName[] = ['name', 'email', 'phone', 'password', 'password2', 'terms'];

export const INITIAL_VALUES: SignupValues = {
    name: '', email: '', phone: '', password: '', password2: '', terms: false,
};

export const STRENGTH_LABELS = ['—', '약함', '보통', '강함'] as const;

// 이름: 완성형 한글 2~5자
const checkName = (v: string): boolean => /^[가-힣]{2,5}$/.test(v.trim());

const checkEmail = (v: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

const checkPhone = (v: string): boolean => /^01[016789]-?\d{3,4}-?\d{4}$/.test(v.trim());

// 비밀번호: 8자 이상, 영문 + 숫자 + 특수문자
const checkPassword = (v: string): boolean =>
    v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v) && /[^A-Za-z0-9]/.test(v);

export function validate(values: SignupValues): FieldFlags {
    return {
        name: checkName(values.name),
        email: checkEmail(values.email),
        phone: checkPhone(values.phone),
        password: checkPassword(values.password),
        password2: values.password2.length > 0 && values.password2 === values.password,
        terms: values.terms,
    };
}

// 이름 입력창에서 한글과 공백 외의 문자 제거
export const filterName = (v: string): string => v.replace(/[^ㄱ-ㅎㅏ-ㅣ가-힣\s]/g, '');

export function strengthOf(pw: string): StrengthLevel {
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
    return Math.min(3, Math.max(1, Math.ceil((score * 3) / 4))) as StrengthLevel;
}