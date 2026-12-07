const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('table rows include bottom borders for datatable row separation', () => {
    const source = fs.readFileSync(
        path.resolve(__dirname, '../../resources/js/components/ui/table.tsx'),
        'utf8',
    );

    const tableRowBlock = source.match(/function TableRow[\s\S]*?function TableHead/)?.[0] ?? '';

    assert.match(tableRowBlock, /border-b/);
});

