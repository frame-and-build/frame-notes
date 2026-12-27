import type { ChangeEventHandler, Ref } from 'react';

interface TermsFieldProps {
    checked: boolean;
    error: boolean;
    shaking: boolean;
    inputRef: Ref<HTMLInputElement>;
    onChange: ChangeEventHandler<HTMLInputElement>;
    onBlur: () => void;
    onShakeEnd: () => void;
}

export default function TermsField({ error, shaking, inputRef, onShakeEnd, ...rest }: TermsFieldProps) {
    return (
        <div className="field">
            <label className={shaking ? 'terms shake' : 'terms'} onAnimationEnd={onShakeEnd}>
                <input {...rest} ref={inputRef} type="checkbox" id="terms" name="terms" required aria-invalid={error} />
                <span><a href="#" onClick={(e) => e.preventDefault()}>이용약관</a> 및 <a href="#" onClick={(e) => e.preventDefault()}>개인정보 처리방침</a>에 동의합니다. <span className="req" aria-hidden="true">*</span></span>
            </label>
            <p className={error ? 'msg show' : 'msg'}>이용약관에 동의해주세요.</p>
        </div>
    );
}