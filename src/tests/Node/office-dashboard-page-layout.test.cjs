const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('Office dashboard exposes starter foundation sections', () => {
    const pageSource = fs.readFileSync(
        path.resolve(
            __dirname,
            '../../resources/js/pages/office/dashboard.tsx',
        ),
        'utf8',
    );

    assert.match(pageSource, /User & RBAC/);
    assert.match(pageSource, /Role & Permission/);
    assert.match(pageSource, /Activity Log/);
    assert.match(pageSource, /Appearance/);
    assert.doesNotMatch(pageSource, /payment|provider|webhook|reconciliation/i);
    assert.doesNotMatch(pageSource, /PlaceholderPattern/);
});
