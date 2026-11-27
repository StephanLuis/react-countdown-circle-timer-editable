import assert from 'node:assert/strict';
import { test } from 'node:test';
import { durationInMilliseconds, durationValue } from '../duration.js';

test('converts durations including days and fractional seconds', () => {
    const value = '2:03:04:05.123';
    assert.equal(durationValue(durationInMilliseconds(value)), value);
    assert.equal(durationInMilliseconds('00:00:00.100'), 100);
});

test('rejects invalid, zero and unrepresentable durations', () => {
    for (const value of ['not a duration', '0:24:00:00.000', '0:00:00:00.000', '999999999999:00:00:00.000']) {
        assert.throws(() => durationInMilliseconds(value));
    }
});
