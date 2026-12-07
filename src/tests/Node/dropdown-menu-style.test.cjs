const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('dropdown action menus keep long labels on one line', () => {
    const source = fs.readFileSync(
        path.resolve(
            __dirname,
            '../../resources/js/components/ui/dropdown-menu.tsx',
        ),
        'utf8',
    );

    const contentBlock =
        source.match(
            /function DropdownMenuContent[\s\S]*?function DropdownMenuGroup/,
        )?.[0] ?? '';
    const itemBlock =
        source.match(
            /function DropdownMenuItem[\s\S]*?function DropdownMenuCheckboxItem/,
        )?.[0] ?? '';
    const checkboxBlock =
        source.match(
            /function DropdownMenuCheckboxItem[\s\S]*?function DropdownMenuRadioGroup/,
        )?.[0] ?? '';
    const radioBlock =
        source.match(
            /function DropdownMenuRadioItem[\s\S]*?function DropdownMenuLabel/,
        )?.[0] ?? '';
    const subTriggerBlock =
        source.match(
            /function DropdownMenuSubTrigger[\s\S]*?function DropdownMenuSubContent/,
        )?.[0] ?? '';
    const subContentBlock =
        source.match(/function DropdownMenuSubContent[\s\S]*?export/)?.[0] ??
        '';

    assert.match(contentBlock, /min-w-48/);
    assert.match(itemBlock, /whitespace-nowrap/);
    assert.match(checkboxBlock, /whitespace-nowrap/);
    assert.match(radioBlock, /whitespace-nowrap/);
    assert.match(subTriggerBlock, /whitespace-nowrap/);
    assert.match(subContentBlock, /min-w-48/);
});
