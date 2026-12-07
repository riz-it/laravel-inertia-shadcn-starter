const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('Office sidebar uses the starter logo component', () => {
    const logoSource = fs.readFileSync(
        path.resolve(__dirname, '../../resources/js/components/app-logo.tsx'),
        'utf8',
    );
    const sidebarSource = fs.readFileSync(
        path.resolve(
            __dirname,
            '../../resources/js/components/app-sidebar.tsx',
        ),
        'utf8',
    );

    assert.match(logoSource, /logoSrc/);
    assert.match(logoSource, /<img/);
    assert.match(sidebarSource, /<AppLogo/);
    assert.match(sidebarSource, /label="Starter"/);
    assert.doesNotMatch(sidebarSource, /Student/);
});
