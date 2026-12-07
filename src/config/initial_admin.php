<?php

return [
    'name' => env('INITIAL_ADMIN_NAME', 'Administrator'),
    'username' => env('INITIAL_ADMIN_USERNAME', env('STATIC_AUTH_USERNAME', 'admin')),
    'email' => env('INITIAL_ADMIN_EMAIL', 'admin@example.com'),
    'password' => env('INITIAL_ADMIN_PASSWORD', env('STATIC_AUTH_PASSWORD', 'change-me')),
];
