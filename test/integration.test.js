import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { JSDOM } from 'jsdom';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import EditableCircleCountdown from '../index.js';

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'http://localhost', pretendToBeVisual: true,
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.customElements = dom.window.customElements;
globalThis.requestAnimationFrame = dom.window.requestAnimationFrame.bind(dom.window);
globalThis.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(dom.window);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
Object.defineProperty(HTMLElement.prototype, 'attachInternals', {
    configurable: true,
    value() {
        return { setValidity() {}, setFormValue() {}, checkValidity: () => true };
    },
});

const container = document.createElement('div');
document.body.appendChild(container);
const root = createRoot(container);

async function waitForInput(value) {
    for (let i = 0; i < 100; i++) {
        await act(async () => { await new Promise(resolve => setTimeout(resolve, 10)); });
        const element = container.querySelector('input-duration');
        if (element?.shadowRoot && element.value === value) return element;
    }
    throw new Error(`Input did not initialize to ${value}`);
}

after(async () => {
    await act(async () => root.unmount());
    dom.window.close();
});

test('starts and stops without built-in buttons and rejects zero', async () => {
    const ref = React.createRef();
    const events = [];
    await act(async () => root.render(React.createElement(EditableCircleCountdown, {
        ref, initialValue: '0:00:00:02.000',
        onStart: () => events.push('start'), onStop: () => events.push('stop'),
    })));
    await waitForInput('0:00:00:02.000');
    assert.equal(container.querySelector('button'), null);
    assert.ok(container.querySelector('svg'));
    await act(async () => {
        assert.equal(ref.current.start(), true);
        assert.equal(ref.current.start(), false);
    });
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 120)); });
    const running = container.querySelector('input-duration');
    assert.equal(running.disabled, true);
    assert.match(running.value, /^0:00:00:01\.\d{3}$/);
    assert.equal(running.parentElement.style.display, 'none');
    assert.match(container.querySelector('[role=timer]').textContent, /^Remaining0:0[12]$/);
    assert.equal(ref.current.edit(), false);
    await act(async () => {
        assert.equal(ref.current.stop(), true);
        assert.equal(ref.current.stop(), false);
    });
    const stopped = container.querySelector('input-duration');
    assert.equal(stopped.disabled, false);
    assert.notEqual(stopped.parentElement.style.display, 'none');
    assert.match(stopped.value, /^0:00:00:01\.\d{3}$/);
    await act(async () => { assert.equal(ref.current.start(), true); });
    await act(async () => { assert.equal(ref.current.stop(), true); });
    const restarted = container.querySelector('input-duration');
    await act(async () => { restarted.value = '0:00:00:00.000'; });
    assert.throws(() => ref.current.start(), /greater than zero/);
    assert.deepEqual(events, ['start', 'stop', 'start', 'stop']);
});

test('shows completion once and restores the editor on request', async () => {
    let completed = 0;
    const ref = React.createRef();
    await act(async () => root.render(React.createElement(EditableCircleCountdown, {
        key: 'completion', ref, initialValue: '0:00:00:00.100',
        onComplete: () => { completed += 1; },
    })));
    await waitForInput('0:00:00:00.100');
    await act(async () => ref.current.start());
    for (let i = 0; i < 25 && !completed; i++) {
        await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); });
    }
    await waitForInput('0:00:00:00.000');
    assert.equal(completed, 1);
    assert.equal(ref.current.stop(), false);
    assert.equal(container.querySelector('input-duration').disabled, false);
    assert.equal(container.querySelector('input-duration').parentElement.style.display, 'none');
    assert.match(container.textContent, /Too late \.\.\./);
    await act(async () => { assert.equal(ref.current.edit(), true); });
    assert.notEqual(container.querySelector('input-duration').parentElement.style.display, 'none');
    assert.doesNotMatch(container.textContent, /Too late \.\.\./);
    assert.equal(ref.current.edit(), false);
});

test('stopping after the deadline calls onComplete, not onStop', async () => {
    const ref = React.createRef();
    const events = [];
    await act(async () => root.render(React.createElement(EditableCircleCountdown, {
        key: 'late-stop', ref, initialValue: '0:00:00:10.000',
        onStop: () => events.push('stop'), onComplete: () => events.push('complete'),
    })));
    await waitForInput('0:00:00:10.000');
    await act(async () => ref.current.start());
    const now = Date.now;
    try {
        Date.now = () => now() + 11000;
        await act(async () => {
            assert.equal(ref.current.stop(), true);
            assert.equal(ref.current.stop(), false);
        });
    } finally {
        Date.now = now;
    }
    await waitForInput('0:00:00:00.000');
    assert.deepEqual(events, ['complete']);
});

test('onComplete can immediately request the editor', async () => {
    const ref = React.createRef();
    let result;
    await act(async () => root.render(React.createElement(EditableCircleCountdown, {
        key: 'edit-on-complete', ref, initialValue: '0:00:00:00.100',
        onComplete: () => { result = ref.current.edit(); },
    })));
    await waitForInput('0:00:00:00.100');
    await act(async () => ref.current.start());
    for (let i = 0; i < 25 && result === undefined; i++) {
        await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); });
    }
    await waitForInput('0:00:00:00.000');
    assert.equal(result, true);
    assert.notEqual(container.querySelector('input-duration').parentElement.style.display, 'none');
});

test('minutes-and-seconds editor rounds stopped time to visible precision', async () => {
    const ref = React.createRef();
    await act(async () => root.render(React.createElement(EditableCircleCountdown, {
        key: 'minutes-seconds', ref, initialValue: '00:00:10.000',
        showDays: false, noHours: true, noMicroseconds: true, minutesDivider: 'm', secondsDivider: 's',
    })));
    const input = await waitForInput('00:00:10.000');
    const fields = [...input.shadowRoot.querySelectorAll('.timeCase input')]
        .filter(field => field.style.display !== 'none');
    assert.deepEqual(fields.map(field => field.name), ['startMinutes', 'startSeconds']);
    assert.equal(input.shadowRoot.querySelector('.bds-m').textContent, 'm');
    assert.equal(input.shadowRoot.querySelector('.bds-s').textContent, 's');
    const now = Date.now;
    try {
        const start = now();
        Date.now = () => start;
        await act(async () => { assert.equal(ref.current.start(), true); });
        Date.now = () => start + 1900;
        await act(async () => { assert.equal(ref.current.stop(), true); });
    } finally {
        Date.now = now;
    }
    await waitForInput('00:00:09.000');
});
