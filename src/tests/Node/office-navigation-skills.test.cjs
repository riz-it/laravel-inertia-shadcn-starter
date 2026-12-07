const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('Office sidebar only exposes dashboard and retained settings', () => {
    const source = fs.readFileSync(
        path.resolve(
            __dirname,
            '../../resources/js/components/app-sidebar.tsx',
        ),
        'utf8',
    );

    assert.match(source, /title: 'Dashboard'/);
    assert.match(source, /title: 'Settings'/);
    assert.match(source, /title: 'Appearance'/);
    assert.match(source, /title: 'Activity Log'/);
    assert.match(source, /title: 'Kelola Role'/);
    assert.match(source, /title: 'Kelola User'/);
    assert.match(source, /title: 'Kelola Permission'/);
    assert.doesNotMatch(source, /payment|provider|webhook|reconciliation/i);
});
