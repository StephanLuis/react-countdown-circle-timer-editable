import React from 'react';
import { createRoot } from 'react-dom/client';
import EditableCircleCountdown from './index.js';
import demoSource from './demo.js?raw';

const h = React.createElement;
const initialSeconds = 10;

function renderRemaining(remainingTime) {
    if (remainingTime <= 0) return h('div', { className: 'completed-display' }, 'Too late ...');
    return h('div', { className: 'remaining-display', role: 'timer', 'aria-label': 'Time remaining' },
        h('span', null, 'Remaining'),
        h('span', { className: 'remaining-time' },
            `${Math.floor(remainingTime / 60)}:${String(remainingTime % 60).padStart(2, '0')}`));
}

function Demo() {
    const timer = React.useRef(null);
    const circle = React.useRef(null);
    const [initial, setInitial] = React.useState(true);
    const [editing, setEditing] = React.useState(false);
    const [running, setRunning] = React.useState(false);
    const [status, setStatus] = React.useState('Ready. Click the circle to edit and start.');

    React.useEffect(() => {
        if (editing) circle.current.querySelector('input-duration')?.shadowRoot?.querySelector('input[name="startMinutes"]')?.focus();
    }, [editing]);

    function edit() {
        if (!circle.current.querySelector('input-duration')?.shadowRoot) {
            setStatus('The duration input is still loading.');
            return;
        }
        if (running) timer.current.stop();
        timer.current.edit();
        setInitial(false);
        setEditing(true);
        setStatus('Editing. Move focus away to start the countdown.');
    }

    function startOnBlur(event) {
        if (event.currentTarget.contains(event.relatedTarget)) return;
        const container = event.currentTarget;
        // Wait for input-duration's change event and React's value update to finish.
        setTimeout(() => {
            if (container.contains(document.activeElement)) return;
            try {
                if (timer.current.start()) setEditing(false);
            } catch (error) {
                setStatus(error.message);
            }
        }, 0);
    }

    return h(React.Fragment, null,
        h('div', {
            className: initial ? 'circle initial' : 'circle', ref: circle,
            onBlur: editing ? startOnBlur : undefined,
        },
            h(EditableCircleCountdown, {
                ref: timer,
                initialValue: `00:00:${String(initialSeconds).padStart(2, '0')}.000`,
                inputProps: {
                    showDays: false,
                    noHours: true,
                    noMicroseconds: true,
                    minutesDivider: 'm',
                    secondsDivider: 's',
                },
                circleProps: {
                    size: 300,
                    strokeWidth: 12,
                    children: ({ remainingTime }) => renderRemaining(remainingTime),
                },
                idleColor: editing ? '#2196f3' : '#004777',
                onStart: () => { setRunning(true); setStatus('Countdown running. Click the circle to edit the remaining time.'); },
                onStop: () => setRunning(false),
                onComplete: () => { setRunning(false); setStatus('Countdown complete. Click the circle to set a new duration.'); },
            }),
            initial && renderRemaining(initialSeconds),
            !editing && h('button', { type: 'button', className: 'edit-circle', onClick: edit, 'aria-label': 'Edit duration' })),
        h('p', { role: 'status' }, status));
}

document.querySelector('#demo-source').textContent = demoSource;
createRoot(document.querySelector('#app')).render(h(Demo));
