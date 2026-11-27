# Editable React circle countdown

An independent integration of [`@stephanluis/react-input-duration`](https://www.npmjs.com/package/@stephanluis/react-input-duration)
and [`react-countdown-circle-timer`](https://github.com/vydimitrov/react-countdown-circle-timer).
The duration input sits inside an animated countdown circle. Applications provide their own buttons.

[Try the live demo](https://stephanluis.github.io/react-countdown-circle-timer-editable/)

![Editable React circle countdown demo](https://raw.githubusercontent.com/StephanLuis/react-countdown-circle-timer-editable/main/Kooha-2026-11-27-11-48-17.gif)

## Installation

```sh
npm install @stephanluis/react-countdown-circle-timer-editable
```

React 18.2 or 19 and React DOM are required.

## Usage

```jsx
import { useRef, useState } from 'react';
import EditableCircleCountdown from '@stephanluis/react-countdown-circle-timer-editable';

function TimerExample() {
    const timer = useRef(null);
    const [running, setRunning] = useState(false);
    const [status, setStatus] = useState('Ready.');

    function start() {
        try {
            timer.current.start();
        } catch (error) {
            setStatus(error.message);
        }
    }

    return <>
        <EditableCircleCountdown ref={timer} initialValue="0:00:00:10.000"
            onStart={() => { setRunning(true); setStatus('Countdown running.'); }}
            onStop={() => { setRunning(false); setStatus('Countdown stopped.'); }}
            onComplete={() => { setRunning(false); setStatus('Countdown complete.'); }} />
        <button type="button" onClick={running ? () => timer.current.stop() : start}>
            {running ? 'Stop' : 'Start'}
        </button>
        <p role="status">{status}</p>
    </>;
}
```

`initialValue` accepts `HH:mm:ss.SSS` or `D:HH:mm:ss.SSS` and is used only on mount.
`start()` uses the last committed duration and throws if the input is not ready, invalid, zero,
or outside JavaScript's safe integer and date ranges. `stop()` preserves the remaining duration
for editing. Each method returns `true` when it acts and `false` if already in that state.
`onStart`, `onStop`, and `onComplete` are React callbacks; stopping after the deadline calls
`onComplete` instead of `onStop`. The input is disabled while running.
Use `idleColor` to set the circle color when it is not running (default `#004777`).

This project is not affiliated with or endorsed by react-countdown-circle-timer.

## Local demo

Run `npm install`, then `npm run demo`, and open the URL printed by Vite. Run `npm test` to check
the integration and its TypeScript declarations. The demo starts on blur and lets you click the
circle to edit. Enter from any field or forward Tab from the milliseconds field starts the
countdown and leaves focus on the page. Keyboard handling is provided by input-duration; the demo
starts the countdown when editing ends.

The GitHub Pages workflow builds and deploys the demo when changes are pushed to `main`.
