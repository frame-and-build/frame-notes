import { useState } from 'react';
import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import type { TextFieldName } from '../ts/types';
import { useShake } from './useShake.ts';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    name: TextFieldName;
    label: string;
    message: string;
    touched: boolean;
    error: boolean;
    inputRef: Ref<HTMLInputElement>;
    children?: ReactNode;
}

export default function TextField({
    name, label, message, touched, error, inputRef, children, type = 'text', ...rest
}: TextFieldProps) {
    const [visible, setVisible] = useState(false);
    const { shaking, stopShake } = useShake(error);
    const isPassword = type === 'password';

    const input = (
        <input
            {...rest}
            ref={inputRef}
            id={name}
            name={name}
            type={isPassword && visible ? 'text' : type}
            required
            aria-inbalid={error}
            className={[touched && 'touched', shaking && 'shake'].filter(Boolean).join(' ')}
            onAnimationEnd={stopShake}
        />
    );

    return (
        <div className="field">
            <label htmlFor={name}>{label} <span className="req" aria-hidden="true">*</span></label>
            {isPassword ? (
                <div className="pwd-wrap">
                    {input}
                    <button
                        type="button"
                        className="toggle-pwd"
                        aria-label={visible ? '비밀번호 숨기기' : '비밀번호 표시'}
                        onClick={(e) => {
                            setVisible((v) => !v);
                            e.currentTarget.parentElement?.querySelector('input')
                        }}
                    >
                        {visible ? '🙈' : '👁'}
                    </button>
                </div>
            ) : input}
            {children}
            <p className={error ? 'msg show' : 'msg'}>{message}</p>
        </div>
    );
}