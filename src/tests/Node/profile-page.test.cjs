const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('general profile renders only account and role information', () => {
    const pageSource = fs.readFileSync(
        path.resolve(
            __dirname,
            '../../resources/js/pages/office/settings/profile.tsx',
        ),
        'utf8',
    );

    assert.match(pageSource, /profile\.account/);
    assert.match(pageSource, /Informasi akun/);
    assert.match(pageSource, /Role akses/);
    assert.doesNotMatch(pageSource, /SIAKAD|biodata|student|employee/i);
    assert.doesNotMatch(pageSource, /useForm/);
});

test('profile is a separate Office page while settings keeps its own navigation', () => {
    const pageSource = fs.readFileSync(
        path.resolve(
            __dirname,
            '../../resources/js/pages/office/settings/profile.tsx',
        ),
        'utf8',
    );
    const appSource = fs.readFileSync(
        path.resolve(__dirname, '../../resources/js/app.tsx'),
        'utf8',
    );
    const settingsLayoutSource = fs.readFileSync(
        path.resolve(
            __dirname,
            '../../resources/js/layouts/settings/layout.tsx',
        ),
        'utf8',
    );

    assert.match(appSource, /name\.startsWith\('office\/settings\/'\)\s*\?\s*\[AppLayout, SettingsLayout\]/);
    assert.doesNotMatch(settingsLayoutSource, /editProfile|isProfilePage/);
    assert.match(pageSource, /Informasi akun/);
    assert.match(pageSource, /sm:grid-cols-2/);
    assert.doesNotMatch(pageSource, /bg-gradient-to/);
});
