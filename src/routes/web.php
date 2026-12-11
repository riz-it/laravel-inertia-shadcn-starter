<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Office\ActivityLogController;
use App\Http\Controllers\Office\CustomerController;
use App\Http\Controllers\Office\DashboardController;
use App\Http\Controllers\Office\ExpenseController;
use App\Http\Controllers\Office\FinancialReportController;
use App\Http\Controllers\Office\InventoryController;
use App\Http\Controllers\Office\PermissionController;
use App\Http\Controllers\Office\RoleController;
use App\Http\Controllers\Office\SalesController;
use App\Http\Controllers\Office\Settings\AppearanceController;
use App\Http\Controllers\Office\Settings\ProfileController;
use App\Http\Controllers\Office\Settings\ThemeController;
use App\Http\Controllers\Office\ShopController;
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
    Route::get('inventory', [InventoryController::class, 'index'])->can('inventory.view')->name('inventory.index');
    Route::get('inventory/{variant}/photos/{photo}', [InventoryController::class, 'photo'])
        ->can('inventory.view')->withTrashed()->name('inventory.photo');
    Route::post('inventory', [InventoryController::class, 'store'])->can('inventory.create')->name('inventory.store');
    Route::patch('inventory/{variant}', [InventoryController::class, 'update'])->can('update', 'variant')->name('inventory.update');
    Route::delete('inventory/{variant}', [InventoryController::class, 'destroy'])->can('delete', 'variant')->name('inventory.destroy');
    Route::patch('inventory/{variant}/restore', [InventoryController::class, 'restore'])->can('restore', 'variant')->withTrashed()->name('inventory.restore');
    Route::delete('inventory/{variant}/force', [InventoryController::class, 'forceDelete'])->can('forceDelete', 'variant')->withTrashed()->name('inventory.force-delete');

    Route::get('customers', [CustomerController::class, 'index'])->can('customers.view')->name('customers.index');
    Route::post('customers', [CustomerController::class, 'store'])->can('customers.create')->name('customers.store');
    Route::patch('customers/{customer}', [CustomerController::class, 'update'])->can('update', 'customer')->name('customers.update');
    Route::delete('customers/{customer}', [CustomerController::class, 'destroy'])->can('delete', 'customer')->name('customers.destroy');
    Route::patch('customers/{customer}/restore', [CustomerController::class, 'restore'])->can('restore', 'customer')->withTrashed()->name('customers.restore');
    Route::delete('customers/{customer}/force', [CustomerController::class, 'forceDelete'])->can('forceDelete', 'customer')->withTrashed()->name('customers.force-delete');

    Route::get('cashier', [SalesController::class, 'create'])->can('sales.create')->name('sales.create');
    Route::get('cashier/customers', [SalesController::class, 'customers'])->can('sales.create')->name('sales.customers');
    Route::post('sales', [SalesController::class, 'store'])->can('sales.create')->name('sales.store');
    Route::get('sales/{sale}', [SalesController::class, 'show'])->can('view', 'sale')->name('sales.show');
    Route::patch('sales/{sale}/void', [SalesController::class, 'void'])->can('void', 'sale')->name('sales.void');
    Route::get('sales-report', [SalesController::class, 'report'])->can('sales-reports.view')->name('sales.report');

    Route::get('expenses', [ExpenseController::class, 'index'])->can('expenses.view')->name('expenses.index');
    Route::post('expenses', [ExpenseController::class, 'store'])->can('expenses.create')->name('expenses.store');
    Route::patch('expenses/{expense}', [ExpenseController::class, 'update'])->can('update', 'expense')->name('expenses.update');
    Route::delete('expenses/{expense}', [ExpenseController::class, 'destroy'])->can('delete', 'expense')->name('expenses.destroy');
    Route::patch('expenses/{expense}/restore', [ExpenseController::class, 'restore'])->can('restore', 'expense')->withTrashed()->name('expenses.restore');
    Route::delete('expenses/{expense}/force', [ExpenseController::class, 'forceDelete'])->can('forceDelete', 'expense')->withTrashed()->name('expenses.force-delete');

    Route::get('financial-report', [FinancialReportController::class, 'index'])->can('financial-reports.view')->name('financial-report.index');
    Route::get('financial-report/print/{mode}', [FinancialReportController::class, 'print'])->whereIn('mode', ['summary', 'detail'])
        ->can('financial-reports.view')->name('financial-report.print');

    Route::get('shop-profile', [ShopController::class, 'edit'])->can('shop-profile.update')->name('shop-profile.edit');
    Route::post('shop-profile/preview', [ShopController::class, 'preview'])->can('shop-profile.update')->name('shop-profile.preview');
    Route::patch('shop-profile', [ShopController::class, 'update'])->can('shop-profile.update')->name('shop-profile.update');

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
