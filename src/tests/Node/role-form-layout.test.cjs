const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('role permission form uses responsive grouped panels', () => {
    const formSource = fs.readFileSync(
        path.resolve(
            __dirname,
            '../../resources/js/components/roles/role-form.tsx',
        ),
        'utf8',
    );

    assert.match(formSource, /<Card/);
    assert.match(formSource, /grid gap-4 sm:grid-cols-2 xl:grid-cols-3/);
    assert.match(formSource, /formatResourceName/);
    assert.match(formSource, /min-h-10/);
    assert.match(formSource, /Label\s+htmlFor/);
});

test('role create and edit pages give the permission form enough width', () => {
    for (const page of ['create.tsx', 'edit.tsx']) {
        const pageSource = fs.readFileSync(
            path.resolve(
                __dirname,
                `../../resources/js/pages/office/roles/${page}`,
            ),
            'utf8',
        );

        assert.match(pageSource, /className="w-full"/);
        assert.doesNotMatch(pageSource, /max-w-(?:xl|6xl)/);
    }
});
