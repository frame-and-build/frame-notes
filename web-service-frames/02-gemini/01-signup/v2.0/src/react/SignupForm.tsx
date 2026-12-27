import { useEffect, useRef } from 'react';
import PasswordStrength from './PasswordStrength';
import TermsField from './TermsField';
import TextField from './TextField';
import { useSignupForm } from './useSignupForm';

export default function SignupForm() {
    const { values, status, fieldProps, termsProps, handleSubmit } = useSignupForm();
    const bannerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (status === 'done') {
            bannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest'});
        }
    }, [status]);

    return (
        <section className="panel">
            <h2>회원가입</h2>
            <p>아래 정보를 입력해 계정을 만들어 보세요.</p>

            <div ref={bannerRef} className={status === 'idle' ? 'success-banner' : 'success-banner show'} role="status">
                🎉 회원가입이 완료되었습니다! 입력하신 이메일로 인증 메일을 발송했습니다.
            </div>

            <form onSubmit={handleSubmit} noValidate>
                <div className="row">
                    <TextField {...fieldProps('name')} label="이름" placeholder="홍길동" autoComplete="name"
                        message="이름이 올바르지 않습니다." />
                    <TextField {...fieldProps('phone')} label="전화번호" type="tel" inputMode="tel"
                        placeholder="010-1234-5678" autoComplete="tel" message="전화번호 형식이 올바르지 않습니다." />
                </div>

                <TextField {...fieldProps('email')} label="이메일" type="email" inputMode="email"
                    placeholder="you@example.com" autoComplete="email" message="올바른 이메일 주소를 입력해 주세요." />

                <TextField {...fieldProps('password')} label="비밀번호" type="password"
                    placeholder="8자 이상, 영문·숫자·특수문자 조합" autoComplete="new-password"
                    aria-describedby="strengthLabel" message="8자 이상이며 영문, 숫자, 특수문자를 모두 포함해야 합니다.">
                    <PasswordStrength password={values.password} />
                </TextField>

                <TextField {...fieldProps('password2')} label="비밀번호 확인" type="password"
                    placeholder="비밀번호를 다시 입력해 주세요" autoComplete="new-password"
                    message="비밀번호가 일치하지 않습니다." />
                
                <TermsField {...termsProps} />

                <button type="submit" className="submit" disabled={status === 'done'}>가입하기</button>
            </form>

            <p className="login-link">이미 계정이 있으신가요? <a href="#" onClick={(e) => e.preventDefault()}>로그인</a></p>
        </section>
    );
}