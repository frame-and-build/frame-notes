// 폼에 입력되는 값
export interface SignupValues {
    name: string;
    email: string;
    phone: string;
    password: string;
    password2: string;
    terms: boolean;
}

export type FieldName = keyof SignupValues;
export type TextFieldName = Exclude<FieldName, 'terms'>;

// 필드별 true/false 상태 (검증 결과, 방문 여부)
export type FieldFlags = Record<FieldName, boolean>;

export type StrengthLevel = 0 | 1 | 2 | 3;