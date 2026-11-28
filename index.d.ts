import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import type { InputDurationProps } from '@stephanluis/react-input-duration';
import type { Props as CountdownCircleTimerProps } from 'react-countdown-circle-timer';

type CircleColors =
    | { colors?: never; colorsTime?: never }
    | Pick<Extract<CountdownCircleTimerProps, { colors: string }>, 'colors' | 'colorsTime'>
    | Pick<Extract<CountdownCircleTimerProps, { colors: string[] }>, 'colors' | 'colorsTime'>;

export type EditableCircleTimerProps = Omit<CountdownCircleTimerProps,
    'duration' | 'initialRemainingTime' | 'isPlaying' | 'onComplete' | 'colors' | 'colorsTime'> & CircleColors;

export type EditableInputProps = Omit<InputDurationProps, 'value' | 'defaultValue' | 'children'>;

export interface EditableCircleCountdownHandle {
    /** Start with the committed duration; throws if it is invalid or the input is not ready. */
    start(): boolean;
    /** Stop and keep the remaining duration. */
    stop(): boolean;
    /** Show the editor after completion; returns false if it is already shown or running. */
    edit(): boolean;
}

export interface EditableCircleCountdownProps {
    /** Initial duration in HH:mm:ss.SSS or D:HH:mm:ss.SSS format. */
    initialValue?: string;
    /** Circle color when the timer is not running. */
    idleColor?: string;
    /** Show the days field (default true). */
    showDays?: boolean;
    /** Hide the hours field. */
    noHours?: boolean;
    /** Hide milliseconds and round stopped time up to a whole second. */
    noMicroseconds?: boolean;
    /** Text between the minutes and the next visible field. */
    minutesDivider?: string;
    /** Text between seconds and milliseconds. */
    secondsDivider?: string;
    /** Props forwarded to the duration input, except its managed value. */
    inputProps?: EditableInputProps;
    /** Timer appearance, update callback, and custom running/completed renderer. */
    circleProps?: EditableCircleTimerProps;
    onStart?: () => void;
    onStop?: () => void;
    onComplete?: () => void;
}

declare const EditableCircleCountdown: ForwardRefExoticComponent<EditableCircleCountdownProps & RefAttributes<EditableCircleCountdownHandle>>;
export default EditableCircleCountdown;
