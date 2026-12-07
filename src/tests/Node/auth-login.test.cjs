const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const loginSource = fs.readFileSync(
    path.join(__dirname, '../../resources/js/pages/auth/login.tsx'),
    'utf8',
);
const layoutSource = fs.readFileSync(
    path.join(
        __dirname,
        '../../resources/js/layouts/auth/auth-simple-layout.tsx',
    ),
    'utf8',
);

test('login page exposes the static administrator credential form', () => {
    assert.match(loginSource, /useForm/);
    assert.match(loginSource, /username/);
    assert.match(loginSource, /password/);
    assert.match(loginSource, /kredensial administrator starter/);
    assert.doesNotMatch(loginSource, /data-test="gate-login-button"/);
    assert.doesNotMatch(loginSource, /Masuk dengan SSO Gate|Portal RPL/);
});

test('login layout keeps the branded panel style while keeping its copy concise', () => {
    assert.match(layoutSource, /max-w-4xl/);
    assert.match(layoutSource, /lg:grid-cols-\[1fr_1fr\]/);
    assert.match(layoutSource, /size-56|size-48/);
    assert.match(layoutSource, /border-\[16px\]/);
    assert.doesNotMatch(layoutSource, /Portal RPL/);
    assert.doesNotMatch(layoutSource, /text-4xl|text-5xl/);
    assert.doesNotMatch(layoutSource, /min-h-\[calc\(100svh/);
    assert.doesNotMatch(
        layoutSource,
        /Dokumen dan proses tersusun|Mendukung layanan akademik/,
    );
});

test('login action posts to the local auth endpoint', () => {
    assert.match(loginSource, /post\(store\.url\(\)\)/);
    assert.match(loginSource, /<Button className="w-full"/);
    assert.doesNotMatch(loginSource, /loginStore|ArrowRight|ShieldCheck|Anda akan diarahkan/);
});

test('desktop auth layout removes the upper-left Laravel logo', () => {
    assert.equal((layoutSource.match(/<AppLogoIcon/g) ?? []).length, 1);
    assert.match(layoutSource, /lg:hidden[\s\S]*<AppLogoIcon/);
});

test('main auth card provides breathing room without extra copy', () => {
    assert.match(layoutSource, /mx-auto grid[\s\S]*lg:min-h-\[34rem\]/);
    assert.doesNotMatch(layoutSource, /Layanan terintegrasi/);
    assert.match(layoutSource, /relative flex flex-1 items-center/);
    assert.doesNotMatch(layoutSource, /lg:justify-between/);
    assert.match(layoutSource, /Authentication, RBAC, activity log/);
});
