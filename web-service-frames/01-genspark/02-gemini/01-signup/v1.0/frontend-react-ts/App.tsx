import React, { useEffect, useState } from 'react';
import { SignupForm } from './components/SignupForm';
import type { ThemeName } from './types/auth';
import './style.css';

const THEMES: { id: ThemeName; label: string }[] = [
    { id: 'aurora', label: '오로라 테마' },
    { id: 'sunset', label: '선셋 테마' },
    { id: 'mint', label: '민트 테마' },
];

export default function App() {
    const [theme, setTheme] = useState<ThemeName>(() => {
        try {
            const saved = window.localStorage.getItem('aurora-theme') as ThemeName | null;
            return saved === 'sunset' || saved === 'mint' || saved === 'aurora' ? saved : 'aurora';
        } catch {
            return 'aurora';
        }
    });

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        try {
            window.localStorage.setItem('aurora-theme', theme);
        } catch {
            // 무시
        }
    }, [theme]);

    return (
        <>
            <div className="bg" aria-hidden="true">
                <span className="blob b1" />
                <span className="blob b2" />
                <span className="blob b3" />
            </div>
            <div className="grid-overlay" aria-hidden="true" />

            <div className="theme-switch" role="group" aria-label="테마 색상 선택">
                {THEMES.map((t) => (
                    <button
                        key={t.id}
                        className="dot"
                        type="button"
                        data-theme-set={t.id}
                        aria-pressed={theme === t.id}
                        aria-label={t.label}
                        onClick={() => setTheme(t.id)}
                    >
                        <span />
                    </button>
                ))}
            </div>

            <main className="stage">
                <section className="card" aria-labelledby="pageTitle">
                    <aside className="brand">
                        <div className="logo">
                            <span className="logo-mark" aria-hidden="true">A</span>
                            <span>Aurora</span>
                        </div>
                        <h1>
                            지금 합류하고
                            <br />
                            팀의 워크플로를
                            <br />
                            한 단계 끌어올리세요
                        </h1>
                        <p className="sub">가입 후 3분이면 첫 프로젝트를 만들 수 있습니다.</p>
                    </aside>
                    <div className="pane">
                        <SignupForm />
                    </div>
                </section>
            </main>
        </>
    );
}