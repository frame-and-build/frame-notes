import { STRENGTH_LABELS, strengthOf } from '../ts/validation';

export default function PasswordStrength({ password }: { password: string }) {
    const level = strengthOf(password);

    return (
        <>
            <div className="strength" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                    <i key={i} className={i < level ? `on-${level}` : ''} />
                ))}
            </div>
            <p className="strength-label" id="strengthLabel">비밀번호 강도: {STRENGTH_LABELS[level]}</p>
        </>
    );
}