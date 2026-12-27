import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type { FieldFlags, FieldName, SignupValues, TextFieldName } from '../ts/types';
import { FIELD_ORDER, INITIAL_VALUES, filterName, validate } from '../ts/validation';

const flags = (value: boolean): FieldFlags => ({
    name: value, email: value, phone: value, password: value, password2: value, terms: value,
});

// idle: 처음 / done: 가입 완료 / editing: 완료 후 다시 입력 중
type Status = 'idle' | 'done' | 'editing';

export function useSignupForm() {
    const [values, setValues] = useState<SignupValues>(INITIAL_VALUES);
    const [touched, setTouched] = useState<FieldFlags>(flags(false));
    const [status, setStatus] = useState<Status>('idle');
    const [termsShaking, setTermsShaking] = useState(false);
    const inputs = useRef<Partial<Record<FieldName, HTMLInputElement | null>>>({});

    const valid = validate(values); // 값이 바뀔 때마다 자동으로 다시 계산

    const touch = (name: FieldName) => setTouched((prev) => ({ ...prev, [name]: true}));

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { type, value, checked } = e.target;
        const name = e.target.name as FieldName;
        const next = type === 'checkbox' ? checked : name === 'name' ? filterName(value) : value;
        setValues((prev) => ({ ...prev, [name]: next }));
        touch(name);
        setStatus((prev) => (prev === 'done' ? 'editing' : prev));
    };

    const register = (name: FieldName) => (el: HTMLInputElement | null) => {
        inputs.current[name] = el;
    };

    const fieldProps = (name: TextFieldName) => ({
        name,
        value: values[name],
        touched: touched[name],
        error: touched[name] && !valid[name],
        inputRef: register(name),
        onChange: handleChange,
        OnBlur: () => touch(name),
    });

    const termsProps = {
        checked: values.terms,
        error: touched.terms && !valid.terms,
        inputRef: register('terms'),
        onChange: handleChange,
        onBlur: () => touch('terms'),
        shaking: termsShaking,
        onShakeEnd: () => setTermsShaking(false),
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const firstInvalid = FIELD_ORDER.find((name) => !valid[name]);

        if (firstInvalid) {
            setTouched(flags(true));
            inputs.current[firstInvalid]?.focus();
            if (firstInvalid === 'terms') setTermsShaking(true);
            return;
        }

        setStatus('done');
        setValues(INITIAL_VALUES);
        setTouched(flags(false));
    };

    return { values, status, fieldProps, termsProps, handleSubmit };
}