export type ThemeName = 'aurora' | 'sunset' | 'mint';

export type FieldKey = 'name' | 'email' | 'password' | 'confirm';

export interface ValidationResult {
    ok: boolean;
    msg: string;
}

export interface PasswordScore {
    passed: {
        len: boolean;
        mix: boolean;
        special: boolean;
    };
    level: 0 | 1 | 2 | 3 | 4;
}

export interface SignupPayload {
    name: string;
    email: string;
    password: string;
    agreeTerms: boolean;
    agreePrivacy: boolean;
    agreeMarketing: boolean;
}

export interface SignupResponse {
    id: string;
    email: string;
    status: string;
    message: string;
}

export interface ApiErrorBody {
    code?: string;
    message?: string;
    fields?: Partial<Record<FieldKey, string>>;
}