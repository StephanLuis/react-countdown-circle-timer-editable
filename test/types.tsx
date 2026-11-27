import { createRef } from 'react';
import EditableCircleCountdown, { type EditableCircleCountdownHandle } from '../index.js';

const ref = createRef<EditableCircleCountdownHandle>();
<EditableCircleCountdown ref={ref} initialValue="0:00:00:10.000" idleColor="#2196f3" onStart={() => {}} onStop={() => {}} onComplete={() => {}} />;
<EditableCircleCountdown showDays={false} noHours noMicroseconds minutesDivider="m" secondsDivider="s" />;
ref.current?.start();
ref.current?.stop();
ref.current?.edit();
// @ts-expect-error Duration must be a string.
<EditableCircleCountdown initialValue={10} />;
