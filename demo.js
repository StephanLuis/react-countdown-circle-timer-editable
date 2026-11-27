import React from 'react';
import { createRoot } from 'react-dom/client';
import EditableCircleCountdown from './index.js';
import demoSource from './demo.js?raw';

const h = React.createElement;

function Demo() {
    const timer = React.useRef(null);
    const circle = React.useRef(null);
    const [editing, setEditing] = React.useState(false);
    const [running, setRunning] = React.useState(false);
    const [status, setStatus] = React.useState('Ready. Click the circle to edit and start.');

    React.useEffect(() => {
        if (editing) circle.current.querySelector('input-duration')?.shadowRoot?.querySelector('input')?.focus();
    }, [editing]);

    function edit() {
        if (!circle.current.querySelector('input-duration')?.shadowRoot) {
            setStatus('The duration input is still loading.');
            return;
        }
        if (running) timer.current.stop();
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

    // The currently published input-duration does not yet handle these keys.
    function finishOnKey(event) {
        const field = event.nativeEvent.composedPath()[0];
        if (event.nativeEvent.isComposing || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey
            || !(field instanceof HTMLInputElement)) return;
        if (event.key === 'Enter' || (event.key === 'Tab' && field.name === 'startMilliSecs')) {
            event.preventDefault();
            field.blur();
        }
    }

    return h(React.Fragment, null,
        h('div', {
            className: 'circle', ref: circle,
            onBlur: editing ? startOnBlur : undefined,
            onKeyDownCapture: editing ? finishOnKey : undefined,
        },
            h(EditableCircleCountdown, {
                ref: timer,
                idleColor: editing ? '#2196f3' : '#004777',
                onStart: () => { setRunning(true); setStatus('Countdown running. Click the circle to edit the remaining time.'); },
                onStop: () => setRunning(false),
                onComplete: () => { setRunning(false); setStatus('Countdown complete. Click the circle to set a new duration.'); },
            }),
            !editing && h('button', { type: 'button', className: 'edit-circle', onClick: edit, 'aria-label': 'Edit duration' })),
        h('p', { role: 'status' }, status));
}

document.querySelector('#demo-source').textContent = demoSource;
createRoot(document.querySelector('#app')).render(h(Demo));
