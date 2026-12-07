const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const source = (file) =>
    fs.readFileSync(path.join(__dirname, '../../resources/js', file), 'utf8');

test('starter dashboard presents the retained foundation features', () => {
    const dashboard = source('pages/office/dashboard.tsx');

    assert.match(dashboard, /Starter/);
    assert.match(dashboard, /User & RBAC/);
    assert.match(dashboard, /Activity Log/);
});

test('public page and its navigation use starter content', () => {
    const home = source('pages/site/home.tsx');
    const header = source('components/site/site-header.tsx');
    const footer = source('components/site/site-footer.tsx');

    assert.match(home, /Starter/);
    assert.match(home, /Starter yang bersih/);
    assert.match(header, /Starter/);
    assert.match(footer, /Starter/);
});
