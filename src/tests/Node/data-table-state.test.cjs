const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const dataTablePath = path.resolve(
    __dirname,
    '../../resources/js/components/data-table/data-table.tsx',
);

test('data table state changes preserve existing server filters', () => {
    const source = fs.readFileSync(dataTablePath, 'utf8');

    assert.match(
        source,
        /onStateChange\(\{\s*\.\.\.initialState,\s*page:\s*next\.pageIndex \+ 1,\s*per_page:\s*next\.pageSize,?\s*\}\)/,
        'pagination must preserve existing filters and sorting',
    );
    assert.match(
        source,
        /onStateChange\(\{\s*\.\.\.initialState,\s*sort:/,
        'sorting must preserve existing filters and pagination state',
    );
    assert.match(
        source,
        /onStateChange\(\{\s*\.\.\.initialState,\s*search:\s*value,\s*page:\s*1\s*\}\)/,
        'search must preserve existing filters and sorting',
    );
});
