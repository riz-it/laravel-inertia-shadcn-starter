const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('role and permission management are grouped under Settings', () => {
    const sidebarSource = fs.readFileSync(
        path.resolve(
            __dirname,
            '../../resources/js/components/app-sidebar.tsx',
        ),
        'utf8',
    );
    const settingsStart = sidebarSource.indexOf('const settingsNavItems');
    const settingsEnd = sidebarSource.indexOf(
        'const mainNavItems',
        settingsStart,
    );
    const mainEnd = sidebarSource.indexOf('const footerNavItems', settingsEnd);
    const settingsSource = sidebarSource.slice(settingsStart, settingsEnd);
    const mainSource = sidebarSource.slice(settingsEnd, mainEnd);
    const userMenuSource = fs.readFileSync(
        path.resolve(
            __dirname,
            '../../resources/js/components/user-menu-content.tsx',
        ),
        'utf8',
    );

    assert.match(settingsSource, /title: 'Kelola Role'/);
    assert.match(settingsSource, /title: 'Kelola Permission'/);
    assert.match(settingsSource, /title: 'Activity Log'/);
    assert.match(settingsSource, /activityLogsIndex\.url\(\)/);
    assert.match(settingsSource, /title: 'Appearance'/);
    assert.match(settingsSource, /settingsAppearanceEdit\.url\(\)/);
    assert.doesNotMatch(settingsSource, /settingsProfileEdit/);
    assert.match(mainSource, /title: 'Settings'/);
    assert.match(mainSource, /items: settingsNavItems/);
    assert.doesNotMatch(mainSource, /title: 'Activity Log'/);
    assert.doesNotMatch(mainSource, /title: 'Kelola Role'/);
    assert.doesNotMatch(mainSource, /title: 'Kelola Permission'/);
    assert.doesNotMatch(settingsSource, /Konfigurasi RPL/);
    assert.match(userMenuSource, /editProfile\.url\(\)/);
    assert.match(userMenuSource, />\s*Profile\s*<\/Link>/);
    assert.match(userMenuSource, /href=\{editAppearance\.url\(\)\}/);
});
