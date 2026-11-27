import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import InputDuration from '@stephanluis/react-input-duration';
import * as circleTimerModule from 'react-countdown-circle-timer';
import { durationInMilliseconds, durationValue } from './duration.js';

const h = React.createElement;
// Node loads the CommonJS build as a default export; bundlers use the ES module build.
const { CountdownCircleTimer } = circleTimerModule.CountdownCircleTimer
    ? circleTimerModule : Reflect.get(circleTimerModule, 'default');

const EditableCircleCountdown = forwardRef(function EditableCircleCountdown({
    initialValue = '0:00:00:10.000', idleColor = '#004777', onStart, onStop, onComplete,
}, ref) {
    const [value, setValue] = useState(initialValue);
    const [run, setRun] = useState(null);
    const inputRef = useRef(null);
    const active = useRef(null);
    const sequence = useRef(0);

    function complete(completedRun) {
        if (!completedRun || active.current !== completedRun) return;
        active.current = null;
        setRun(null);
        setValue(durationValue(0));
        onComplete?.();
    }

    useImperativeHandle(ref, () => ({
        start() {
            if (active.current) return false;
            const element = inputRef.current;
            if (!element || typeof element.checkValidity !== 'function' || element.disabled) {
                throw new Error('The duration input is still loading.');
            }
            if (!element.checkValidity()) throw new Error('Enter a complete duration.');
            const total = durationInMilliseconds(element.value);
            const nextRun = { id: ++sequence.current, total, target: Date.now() + total };
            setValue(element.value);
            active.current = nextRun;
            setRun(nextRun);
            onStart?.();
            return true;
        },
        stop() {
            const currentRun = active.current;
            if (!currentRun) return false;
            const remaining = Math.max(0, currentRun.target - Date.now());
            if (remaining === 0) {
                complete(currentRun);
                return true;
            }
            active.current = null;
            setRun(null);
            setValue(durationValue(remaining));
            onStop?.();
            return true;
        },
    }));

    return h(CountdownCircleTimer, {
        key: run?.id ?? 'idle',
        isPlaying: run !== null,
        duration: run ? run.total / 1000 : 1,
        colors: run ? ['#004777', '#F7B801', '#A30000', '#A30000'] : idleColor,
        colorsTime: run ? [run.total / 1000, run.total / 1000 * 5 / 7, run.total / 1000 * 2 / 7, 0] : undefined,
        size: 300,
        strokeWidth: 12,
        onComplete: () => complete(run),
    }, ({ elapsedTime }) => h(InputDuration, {
        ref: inputRef,
        value: run ? durationValue(Math.max(0, Math.ceil(run.total - elapsedTime * 1000))) : value,
        onChange: setValue,
        showDays: true,
        disabled: run !== null,
        'aria-label': run === null ? 'Set duration' : 'Time remaining',
    }));
});

export default EditableCircleCountdown;
