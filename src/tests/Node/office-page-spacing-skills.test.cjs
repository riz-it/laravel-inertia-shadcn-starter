const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('Office frontend skills require the standard padded page wrapper', () => {
    const skillPaths = [
        '.codex/skills/laravel-feature/SKILL.md',
        '.claude/skills/laravel-feature/SKILL.md',
        '.codex/skills/inertia-react/SKILL.md',
        '.claude/skills/inertia-react/SKILL.md',
        '.codex/skills/shadcn-ui/SKILL.md',
        '.claude/skills/shadcn-ui/SKILL.md',
    ];

    for (const skillPath of skillPaths) {
        const source = fs.readFileSync(
            path.resolve(__dirname, '../../../', skillPath),
            'utf8',
        );

        assert.match(
            source,
            /flex flex-col gap-4 p-4/,
            `${skillPath} must document the standard padded Office page wrapper`,
        );
        assert.match(
            source,
            /AppContent.*padding|padding.*AppContent/i,
            `${skillPath} must explain that AppContent does not provide page padding`,
        );
        assert.match(
            source,
            /Student/,
            `${skillPath} must apply the page padding rule to Student pages too`,
        );
    }
});
