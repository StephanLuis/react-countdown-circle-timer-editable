import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToString } from 'react-dom/server';
import EditableCircleCountdown from '../index.js';

test('renders on the server without browser globals', () => {
    const html = renderToString(React.createElement(EditableCircleCountdown));
    assert.match(html, /input-duration/);
    assert.match(html, /<svg/);
    assert.doesNotMatch(html, /<button/);
});

test('uses the supplied idle circle color', () => {
    const html = renderToString(React.createElement(EditableCircleCountdown, { idleColor: '#2196f3' }));
    assert.match(html, /stroke="#2196f3"/);
});
