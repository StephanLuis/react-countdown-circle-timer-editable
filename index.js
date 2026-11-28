import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import InputDuration from '@stephanluis/react-input-duration';
import * as circleTimerModule from 'react-countdown-circle-timer';
import { countdownMilliseconds, durationValue } from './duration.js';

const h = React.createElement;
// Node loads the CommonJS build as a default export; bundlers use the ES module build.
const { CountdownCircleTimer } = circleTimerModule.CountdownCircleTimer
    ? circleTimerModule : Reflect.get(circleTimerModule, 'default');

const EditableCircleCountdown = forwardRef(function EditableCircleCountdown({
    initialValue = '0:00:00:10.000', idleColor = '#004777',
    showDays, noHours, noMicroseconds, minutesDivider, secondsDivider,
    inputProps, circleProps, onStart, onStop, onComplete,
}, ref) {
    const [value, setValue] = useState(initialValue);
    const [run, setRun] = useState(null);
    const [finished, setFinished] = useState(null);
    const inputRef = useRef(null);
    const active = useRef(null);
    const completed = useRef(null);
    const sequence = useRef(0);
    const hideMicroseconds = noMicroseconds ?? inputProps?.noMicroseconds ?? false;

    function complete(completedRun) {
        if (!completedRun || active.current !== completedRun) return;
        active.current = null;
        completed.current = completedRun;
        setRun(null);
        setFinished(completedRun);
        setValue(durationValue(0));
        onComplete?.();
    }

    useImperativeHandle(ref, () => ({
        start() {
            if (active.current) return false;
            const element = inputRef.current;
            if (!element || typeof element.checkValidity !== 'function') {
                throw new Error('The duration input is still loading.');
            }
            if (element.disabled) throw new Error('The duration input is disabled.');
            if (!element.checkValidity()) throw new Error('Enter a complete duration.');
            const total = countdownMilliseconds(element);
            const nextRun = { id: ++sequence.current, total, target: Date.now() + total };
            setValue(element.value);
            completed.current = null;
            setFinished(null);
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
            setValue(durationValue(hideMicroseconds ? Math.ceil(remaining / 1000) * 1000 : remaining));
            onStop?.();
            return true;
        },
        edit() {
            if (!completed.current || active.current) return false;
            completed.current = null;
            setFinished(null);
            return true;
        },
    }));

    const circleRun = run ?? finished;
    const defaultColors = ['#004777', '#F7B801', '#A30000', '#A30000'];
    return h(CountdownCircleTimer, {
        ...circleProps,
        key: run?.id ?? (finished ? `finished-${finished.id}` : 'idle'),
        isPlaying: run !== null,
        duration: circleRun ? circleRun.total / 1000 : 1,
        initialRemainingTime: finished ? 0 : undefined,
        colors: circleRun ? (circleProps?.colors ?? defaultColors) : idleColor,
        colorsTime: circleRun ? (circleProps?.colors === undefined
            ? [circleRun.total / 1000, circleRun.total / 1000 * 5 / 7, circleRun.total / 1000 * 2 / 7, 0]
            : circleProps.colorsTime) : undefined,
        size: circleProps?.size ?? 300,
        strokeWidth: circleProps?.strokeWidth ?? 12,
        onComplete: () => complete(run),
    }, (timerProps) => {
        const { elapsedTime } = timerProps;
        const remaining = run ? Math.ceil(Math.max(0, run.total - elapsedTime * 1000) / 1000) : 0;
        return h(React.Fragment, null,
            h('div', { style: { display: circleRun ? 'none' : undefined } },
                h(InputDuration, {
                    ...inputProps,
                    ref: inputRef,
                    value: run ? durationValue(Math.max(0, Math.ceil(run.total - elapsedTime * 1000))) : value,
                    onChange: nextValue => { setValue(nextValue); inputProps?.onChange?.(nextValue); },
                    showDays: showDays ?? inputProps?.showDays ?? true,
                    noHours: noHours ?? inputProps?.noHours ?? false,
                    noMicroseconds: hideMicroseconds,
                    minutesDivider: minutesDivider ?? inputProps?.minutesDivider,
                    secondsDivider: secondsDivider ?? inputProps?.secondsDivider,
                    disabled: run !== null || Boolean(inputProps?.disabled),
                    'aria-label': inputProps?.['aria-label'] ?? (run === null ? 'Set duration' : 'Time remaining'),
                })),
            circleRun && circleProps?.children ? circleProps.children(timerProps) : run && h('div', { role: 'timer', 'aria-label': 'Time remaining', style: { display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#333', fontSize: 12, fontWeight: 300, lineHeight: 1.3 } },
                h('span', null, 'Remaining'),
                h('span', { style: { color: '#004777', fontSize: 24, lineHeight: 1.2, fontVariantNumeric: 'tabular-nums' } },
                    `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`)),
            finished && !circleProps?.children && h('div', { style: { color: '#a30000', fontSize: 14 } }, 'Too late ...'));
    });
});

export default EditableCircleCountdown;
