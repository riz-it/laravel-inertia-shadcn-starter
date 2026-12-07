const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('toast icons and colors follow action severity', () => {
    const source = fs.readFileSync(
        path.resolve(__dirname, '../../resources/js/components/ui/sonner.tsx'),
        'utf8',
    );

    assert.match(source, /CircleCheckIcon/);
    assert.match(source, /OctagonXIcon/);
    assert.match(source, /TriangleAlertIcon/);
    assert.match(source, /InfoIcon/);
    assert.match(source, /data-\[type=success\]/);
    assert.match(source, /text-green-/);
    assert.match(source, /data-\[type=error\]/);
    assert.match(source, /text-red-/);
    assert.match(source, /data-\[type=warning\]/);
    assert.match(source, /text-yellow-/);
});
