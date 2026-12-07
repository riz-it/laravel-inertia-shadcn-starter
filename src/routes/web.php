<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Office\ActivityLogController;
use App\Http\Controllers\Office\DashboardController;
use App\Http\Controllers\Office\PermissionController;
use App\Http\Controllers\Office\RoleController;
use App\Http\Controllers\Office\Settings\AppearanceController;
use App\Http\Controllers\Office\Settings\ProfileController;
use App\Http\Controllers\Office\Settings\ThemeController;
use App\Http\Controllers\Office\UserController;
use App\Http\Controllers\Site\HomeController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::middleware('guest')->group(function (): void {
    Route::get('login', [AuthController::class, 'create'])->name('login');
    Route::post('login', [AuthController::class, 'store'])->middleware('throttle:5,1')->name('login.store');
});

Route::post('logout', [AuthController::class, 'destroy'])->middleware('auth')->name('logout');

Route::prefix('office')->name('office.')->middleware(['auth', 'active-user'])->group(function (): void {
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('roles', [RoleController::class, 'index'])->middleware('permission:roles.view')->name('roles.index');
    Route::get('roles/create', [RoleController::class, 'create'])->middleware('permission:roles.create')->name('roles.create');
    Route::post('roles', [RoleController::class, 'store'])->middleware('permission:roles.create')->name('roles.store');
    Route::get('roles/{role}/edit', [RoleController::class, 'edit'])->middleware('permission:roles.update')->name('roles.edit');
    Route::match(['put', 'patch'], 'roles/{role}', [RoleController::class, 'update'])->middleware('permission:roles.update')->name('roles.update');
    Route::delete('roles/{role}', [RoleController::class, 'destroy'])->middleware('permission:roles.delete')->name('roles.destroy');
    Route::patch('roles/{role}/restore', [RoleController::class, 'restore'])->middleware('permission:roles.restore')->withTrashed()->name('roles.restore');
    Route::delete('roles/{role}/force', [RoleController::class, 'forceDelete'])->middleware('permission:roles.force-delete')->withTrashed()->name('roles.force-delete');

    Route::get('users', [UserController::class, 'index'])->middleware('permission:users.view')->name('users.index');
    Route::get('users/create', [UserController::class, 'create'])->middleware('permission:users.create')->name('users.create');
    Route::post('users', [UserController::class, 'store'])->middleware('permission:users.create')->name('users.store');
    Route::get('users/{user}/edit', [UserController::class, 'edit'])->middleware('permission:users.update')->name('users.edit');
    Route::match(['put', 'patch'], 'users/{user}', [UserController::class, 'update'])->middleware('permission:users.update')->name('users.update');
    Route::delete('users/{user}', [UserController::class, 'destroy'])->middleware('permission:users.delete')->name('users.destroy');
    Route::patch('users/{user}/restore', [UserController::class, 'restore'])->middleware('permission:users.restore')->withTrashed()->name('users.restore');
    Route::delete('users/{user}/force', [UserController::class, 'forceDelete'])->middleware('permission:users.force-delete')->withTrashed()->name('users.force-delete');

    Route::get('permissions', [PermissionController::class, 'index'])->middleware('permission:permissions.view')->name('permissions.index');
    Route::get('activity-logs', [ActivityLogController::class, 'index'])->middleware('permission:activity-logs.view')->name('activity-logs.index');

    Route::get('settings/profile', [ProfileController::class, 'edit'])->name('settings.profile.edit');
    Route::patch('settings/profile', [ProfileController::class, 'update'])->name('settings.profile.update');
    Route::get('settings/theme', [ThemeController::class, 'edit'])->name('settings.theme.edit');
    Route::patch('settings/theme', [ThemeController::class, 'update'])->middleware('permission:settings.update-theme')->name('settings.theme.update');
    Route::get('settings/appearance', [AppearanceController::class, 'edit'])->name('settings.appearance.edit');
});
