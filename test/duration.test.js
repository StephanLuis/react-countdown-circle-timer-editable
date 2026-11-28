import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countdownMilliseconds, durationValue } from '../duration.js';

test('uses milliseconds from the input and formats durations', () => {
    const value = '2:03:04:05.123';
    assert.equal(durationValue(countdownMilliseconds({ valueAsMilliseconds: 183845123 })), value);
    assert.equal(countdownMilliseconds({ valueAsMilliseconds: 100 }), 100);
});

test('rejects zero, unavailable and unrepresentable countdown durations', () => {
    for (const value of [0, undefined, Number.MAX_SAFE_INTEGER]) {
        assert.throws(() => countdownMilliseconds({ valueAsMilliseconds: value }), /greater than zero/);
    }
    assert.throws(() => countdownMilliseconds({
        get valueAsMilliseconds() { throw new RangeError('Too large'); },
    }), /greater than zero/);
});
