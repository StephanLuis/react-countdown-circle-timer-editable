import { createRef } from 'react';
import EditableCircleCountdown, { type EditableCircleCountdownHandle } from '../index.js';

const ref = createRef<EditableCircleCountdownHandle>();
<EditableCircleCountdown ref={ref} initialValue="0:00:00:10.000" idleColor="#2196f3" onStart={() => {}} onStop={() => {}} onComplete={() => {}} />;
<EditableCircleCountdown showDays={false} noHours noMicroseconds minutesDivider="m" secondsDivider="s" />;
<EditableCircleCountdown
    inputProps={{ name: 'duration', noMinutes: true, tabThrough: true, onChange: value => value.toUpperCase() }}
    circleProps={{
        colors: ['#004777', '#A30000'], colorsTime: [10, 0], size: 220,
        onUpdate: remainingTime => remainingTime.toFixed(),
        children: ({ remainingTime, elapsedTime, color }) => <span style={{ color }}>{remainingTime + elapsedTime}</span>,
    }}
/>;
<EditableCircleCountdown circleProps={{ colors: '#004777' }} />;
// @ts-expect-error The integration manages the input value.
<EditableCircleCountdown inputProps={{ value: '00:00:10.000' }} />;
// @ts-expect-error The integration manages timer playback.
<EditableCircleCountdown circleProps={{ isPlaying: true }} />;
// @ts-expect-error Multiple colors require matching color times.
<EditableCircleCountdown circleProps={{ colors: ['#004777', '#A30000'] }} />;
ref.current?.start();
ref.current?.stop();
ref.current?.edit();
// @ts-expect-error Duration must be a string.
<EditableCircleCountdown initialValue={10} />;
