const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

function read(relativePath) {
    return fs.readFileSync(
        path.resolve(__dirname, '..', '..', relativePath),
        'utf8',
    );
}

const FILTER_PAGE_FILES = [
    'resources/js/pages/office/activity-logs/index.tsx',
    'resources/js/pages/office/roles/index.tsx',
    'resources/js/pages/office/permissions/index.tsx',
];

test('DataTable exposes filter content to the toolbar', () => {
    const tableSource = read('resources/js/components/data-table/data-table.tsx');

    assert.match(tableSource, /filterContent\?: React\.ReactNode/);
    assert.match(tableSource, /filterContent=\{filterContent\}/);
    assert.match(tableSource, /onFilterApply\?: \(\) => void/);
    assert.match(tableSource, /onFilterReset\?: \(\) => void/);
    assert.match(tableSource, /onFilterCancel\?: \(\) => void/);
});

test('toolbar renders a Filter dialog and puts search on the right', () => {
    const toolbarSource = read(
        'resources/js/components/data-table/data-table-toolbar.tsx',
    );

    assert.match(toolbarSource, /DialogContent/);
    assert.match(toolbarSource, /Filter/);
    assert.match(toolbarSource, /justify-between/);
    assert.match(toolbarSource, /filterContent/);
    assert.match(toolbarSource, /Terapkan Filter/);
    assert.match(toolbarSource, /Reset Filter/);
    assert.match(toolbarSource, /Batal/);
    assert.match(toolbarSource, /data-slot=select-trigger/);
    assert.match(toolbarSource, /!max-w-none/);
    assert.match(toolbarSource, /!min-w-0/);
    assert.match(toolbarSource, /onFilterCancel/);
});

test('all DataTable filter pages use the modal filter slot', () => {
    for (const file of FILTER_PAGE_FILES) {
        const source = read(file);

        assert.match(source, /filterContent=/, file);
        assert.match(source, /onFilterApply=/, file);
        assert.match(source, /onFilterReset=/, file);
        assert.match(source, /onFilterCancel=/, file);
        assert.doesNotMatch(source, /toolbar=\{/, file);
    }
});

