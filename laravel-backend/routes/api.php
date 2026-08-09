<?php

use App\Http\Controllers\Api\CountyDataController;
use App\Http\Controllers\Api\SiteSettingsController;
use App\Http\Controllers\Api\SlideshowController;
use App\Http\Controllers\Api\UploadController;
use Illuminate\Support\Facades\Route;

Route::get('/login', function () {
    return response()->json(['message' => 'login endpoint OK']);
});

Route::get('/data', [CountyDataController::class, 'index']);
Route::post('/data/{table}', [CountyDataController::class, 'store']);
Route::delete('/data/{table}/{id}', [CountyDataController::class, 'destroy']);
Route::post('/upload', [UploadController::class, 'store']);

Route::get('/settings', [SiteSettingsController::class, 'index']);
Route::get('/settings/{key}', [SiteSettingsController::class, 'show']);
Route::put('/settings/{key}', [SiteSettingsController::class, 'update']);

Route::get('/slideshow', [SlideshowController::class, 'index']);
Route::post('/slideshow', [SlideshowController::class, 'store']);
Route::put('/slideshow/{id}', [SlideshowController::class, 'update']);
Route::delete('/slideshow/{id}', [SlideshowController::class, 'destroy']);
Route::patch('/slideshow/reorder', [SlideshowController::class, 'reorder']);
