const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

function loadThemeModule() {
    const modulePath = path.resolve(
        __dirname,
        '../../resources/js/lib/theme-style.ts',
    );
    const source = fs.readFileSync(modulePath, 'utf8');
    const output = ts.transpileModule(source, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            jsx: ts.JsxEmit.ReactJSX,
        },
    }).outputText;

    const module = { exports: {} };
    new Function('exports', 'module', output)(module.exports, module);

    return module.exports;
}

test('app primary color style does not override shadcn defaults without a saved color', () => {
    const { createThemeStyle } = loadThemeModule();

    assert.deepEqual(createThemeStyle(null), {});
});

test('app primary color style uses a valid CSS color when a color is saved', () => {
    const { createThemeStyle } = loadThemeModule();

    assert.deepEqual(createThemeStyle('221.2 83.2% 53.3%'), {
        '--theme-primary': 'hsl(221.2 83.2% 53.3%)',
        '--theme-secondary': 'hsl(221.2 83.2% 53.3%)',
        '--theme-accent': 'hsl(221.2 83.2% 53.3%)',
        '--background':
            'color-mix(in srgb, hsl(221.2 83.2% 53.3%) 3%, var(--theme-background-base))',
        '--card':
            'color-mix(in srgb, hsl(221.2 83.2% 53.3%) 2%, var(--theme-card-base))',
        '--popover':
            'color-mix(in srgb, hsl(221.2 83.2% 53.3%) 2%, var(--theme-card-base))',
        '--primary': 'hsl(221.2 83.2% 53.3%)',
        '--primary-foreground': 'oklch(0.985 0 0)',
        '--secondary':
            'color-mix(in srgb, hsl(221.2 83.2% 53.3%) 18%, var(--theme-background-base))',
        '--secondary-foreground': 'var(--foreground)',
        '--muted':
            'color-mix(in srgb, hsl(221.2 83.2% 53.3%) 9%, var(--theme-background-base))',
        '--muted-foreground':
            'color-mix(in srgb, var(--foreground) 62%, var(--theme-background-base))',
        '--accent':
            'color-mix(in srgb, hsl(221.2 83.2% 53.3%) 18%, var(--theme-background-base))',
        '--accent-foreground': 'var(--foreground)',
        '--border': 'var(--theme-border-base)',
        '--input': 'var(--theme-border-base)',
        '--sidebar-primary': 'var(--sidebar-foreground)',
        '--sidebar-primary-foreground': 'var(--theme-sidebar-base)',
        '--sidebar': 'var(--theme-sidebar-base)',
        '--sidebar-accent':
            'color-mix(in srgb, var(--sidebar-foreground) 8%, var(--theme-sidebar-base))',
        '--sidebar-accent-foreground': 'var(--sidebar-foreground)',
        '--sidebar-border': 'var(--theme-border-base)',
        '--ring': 'hsl(221.2 83.2% 53.3%)',
        '--sidebar-ring':
            'color-mix(in srgb, var(--sidebar-foreground) 45%, var(--theme-sidebar-base))',
    });
});

test('app primary color style preserves a saved oklch color', () => {
    const { createThemeStyle } = loadThemeModule();

    assert.equal(
        createThemeStyle('oklch(74.5% .184 86.047)')['--primary'],
        'oklch(74.5% .184 86.047)',
    );
});

test('app theme style applies palette colors to semantic UI tokens', () => {
    const { createThemeStyle } = loadThemeModule();
    const style = createThemeStyle('oklch(68% .184 86.047)', {
        secondary: 'oklch(78% .11 105)',
        accent: 'oklch(32% .04 70)',
    });

    assert.equal(style['--theme-secondary'], 'oklch(78% .11 105)');
    assert.equal(style['--theme-accent'], 'oklch(32% .04 70)');
    assert.equal(
        style['--secondary'],
        'color-mix(in srgb, oklch(78% .11 105) 18%, var(--theme-background-base))',
    );
    assert.equal(
        style['--accent'],
        'color-mix(in srgb, oklch(32% .04 70) 18%, var(--theme-background-base))',
    );
    assert.equal(
        style['--sidebar-accent'],
        'color-mix(in srgb, var(--sidebar-foreground) 8%, var(--theme-sidebar-base))',
    );
    assert.equal(style['--sidebar'], 'var(--theme-sidebar-base)');
    assert.equal(style['--sidebar-primary'], 'var(--sidebar-foreground)');
    assert.equal(
        style['--sidebar-primary-foreground'],
        'var(--theme-sidebar-base)',
    );
    assert.equal(
        style['--sidebar-ring'],
        'color-mix(in srgb, var(--sidebar-foreground) 45%, var(--theme-sidebar-base))',
    );
    assert.equal(style['--sidebar-border'], 'var(--theme-border-base)');
});

test('theme tint mixing preserves palette hues for semantic content tokens', () => {
    const { createThemeStyle } = loadThemeModule();
    const style = createThemeStyle('oklch(68% .184 86.047)', {
        secondary: 'oklch(78% .11 105)',
        accent: 'oklch(32% .04 70)',
    });

    assert.match(style['--muted'], /color-mix\(in srgb,/);
    assert.match(style['--accent'], /color-mix\(in srgb,/);
});

test('theme borders stay neutral instead of inheriting a strong primary tint', () => {
    const { createThemeStyle } = loadThemeModule();
    const style = createThemeStyle('oklch(68% .184 86.047)', {
        secondary: 'oklch(78% .11 105)',
        accent: 'oklch(32% .04 70)',
    });

    assert.equal(style['--border'], 'var(--theme-border-base)');
    assert.equal(style['--input'], 'var(--theme-border-base)');
    assert.equal(style['--sidebar-border'], 'var(--theme-border-base)');
});

test('theme settings includes the requested oklch preset', () => {
    const themePath = path.resolve(
        __dirname,
        '../../resources/js/pages/office/settings/theme.tsx',
    );
    const source = fs.readFileSync(themePath, 'utf8');

    assert.match(source, /oklch\(68% \.184 86\.047\)/);
    assert.match(source, /secondary: 'oklch\(78% \.11 105\)'/);
    assert.match(source, /accent: 'oklch\(32% \.04 70\)'/);
    assert.match(source, /theme_palette/);
});

test('academic yellow preset keeps primary button text light', () => {
    const themePath = path.resolve(
        __dirname,
        '../../resources/js/pages/office/settings/theme.tsx',
    );
    const source = fs.readFileSync(themePath, 'utf8');
    const yellowPreset = source.match(
        /name: 'Kuning Akademik'[\s\S]*?primaryForeground: '([^']+)'/,
    );

    assert.ok(
        yellowPreset,
        'academic yellow preset should define a foreground',
    );
    assert.equal(yellowPreset[1], 'oklch(0.985 0 0)');
});

test('saved primary color is applied at the shared application root', () => {
    const appPath = path.resolve(__dirname, '../../resources/js/app.tsx');
    const source = fs.readFileSync(appPath, 'utf8');

    assert.match(source, /createThemeStyle/);
    assert.match(source, /ThemeRuntime/);
});

test('shared theme runtime receives page props and follows Inertia navigation', () => {
    const appPath = path.resolve(__dirname, '../../resources/js/app.tsx');
    const source = fs.readFileSync(appPath, 'utf8');

    assert.match(source, /withApp\(app, \{ page \}\)/);
    assert.match(source, /router\.on\('navigate'/);
    assert.doesNotMatch(source, /usePage/);
});
