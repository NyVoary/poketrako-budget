<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\MonthController;
use App\Http\Controllers\Api\FixedChargeController;
use App\Http\Controllers\Api\GoalController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\ExportController;
use App\Http\Controllers\Api\MonthFixedChargeController;
use App\Http\Controllers\Api\TransactionController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn() => response()->json(['status' => 'ok']));

Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me',     [AuthController::class, 'me']);
    });
});

Route::middleware('auth:sanctum')->group(function () {
    Route::apiResource('categories', CategoryController::class)->except(['show']);
    Route::post('months/activate', [MonthController::class, 'activate']);
    Route::post('months/{month}/close', [MonthController::class, 'close']);
    Route::get('months/{month}/fixed-charges', [MonthFixedChargeController::class, 'index']);
    Route::post('months/{month}/fixed-charges/{fixedCharge}/pay', [MonthFixedChargeController::class, 'pay']);
    Route::post('months/{month}/fixed-charges/{fixedCharge}/unpay', [MonthFixedChargeController::class, 'unpay']);
    Route::post('months/{month}/fixed-charges/{fixedCharge}/ignore', [MonthFixedChargeController::class, 'ignore']);
    Route::apiResource('months', MonthController::class);
    Route::apiResource('months.transactions', TransactionController::class)->except(['show']);
    Route::post('months/{month}/transactions/{transaction}/settle', [TransactionController::class, 'settle']);
    Route::post('months/{month}/transactions/{transaction}/ignore', [TransactionController::class, 'ignore']);
    Route::apiResource('fixed-charges', FixedChargeController::class)->except(['show']);
    Route::apiResource('goals', GoalController::class);
    Route::post('goals/{goal}/fund', [GoalController::class, 'addFunds']);
    Route::apiResource('events', EventController::class);
    Route::post('events/{event}/complete', [EventController::class, 'complete']);
    Route::get('dashboard/current-month', [DashboardController::class, 'currentMonth']);
    Route::get('dashboard/evolution', [DashboardController::class, 'evolution']);
    Route::get('dashboard/comparison', [DashboardController::class, 'comparison']);

    Route::prefix('exports')->group(function () {
        Route::get('months/{month}/etat-caisse', [ExportController::class, 'etatDeCaisse']);
        Route::get('months/{month}/depenses', [ExportController::class, 'depensesMensuelles']);
        Route::get('charges-fixes', [ExportController::class, 'chargesFixes']);
    });
});
