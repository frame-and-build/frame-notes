import { useState } from 'react';

// 에러가 새로 나타나는 순간에만 흔들기
export function useShake(error: boolean) {
    const [prevError, setPrevError] = useState(error);
    const [shaking, setShaking] = useState(false);

    if (error !== prevError) {
        setPrevError(error);
        setShaking(error);
    }

    return { shaking, stopShake: () => setShaking(false) };
}