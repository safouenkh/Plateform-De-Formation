<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\FormationController;
use App\Http\Controllers\Api\SalleController;
use App\Http\Controllers\Api\HoraireController;
use App\Http\Controllers\Api\InscriptionController;
use App\Http\Controllers\Api\PaiementController;
use App\Http\Controllers\Api\CertificatController;
use App\Http\Controllers\Api\RecommandationController;
use App\Http\Controllers\Api\DashboardController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// Public formations routes
Route::get('/formations', [FormationController::class, 'index']);
Route::get('/formations/categories', [FormationController::class, 'categories']);
Route::get('/formations/featured', [FormationController::class, 'featured']);
Route::get('/formations/{formation}', [FormationController::class, 'show']);

// Certificate verification (public)
Route::post('/certificats/verify', [CertificatController::class, 'verify']);

// Dashboard routes (public)
Route::get('/dashboard/public', [DashboardController::class, 'publicStats']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    
    // Auth routes
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/user', [AuthController::class, 'user']);
        Route::put('/profile', [AuthController::class, 'updateProfile']);
        Route::put('/password', [AuthController::class, 'updatePassword']);
        Route::post('/upload-document', [AuthController::class, 'uploadFormateurDocument']);
        Route::delete('/documents/{documentId}', [AuthController::class, 'deleteFormateurDocument']);
        Route::post('/refresh-token', [AuthController::class, 'refreshToken']);
    });

    // Dashboard routes
    Route::prefix('dashboard')->group(function () {
        Route::get('/admin', [DashboardController::class, 'adminStats'])->middleware('role:admin');
        Route::get('/formateur', [DashboardController::class, 'formateurStats'])->middleware('role:formateur');
        Route::get('/user', [DashboardController::class, 'userStats']);
    });

    // Recommandations routes (for all authenticated users)
    Route::prefix('recommandations')->group(function () {
        Route::get('/questionnaire', [RecommandationController::class, 'getQuestionnaire']);
        Route::post('/submit', [RecommandationController::class, 'submitQuestionnaire']);
        Route::get('/history', [RecommandationController::class, 'history']);
        Route::get('/latest', [RecommandationController::class, 'latest']);
        Route::get('/quick', [RecommandationController::class, 'quickRecommend']);
    });

    // Inscriptions routes
    Route::prefix('inscriptions')->group(function () {
        Route::get('/', [InscriptionController::class, 'index']);
        Route::post('/', [InscriptionController::class, 'store']);
        Route::get('/history', [InscriptionController::class, 'history']);
        Route::get('/statistics', [InscriptionController::class, 'statistics'])->middleware('role:admin,formateur');
        Route::get('/{inscription}', [InscriptionController::class, 'show']);
        Route::put('/{inscription}/status', [InscriptionController::class, 'updateStatus'])->middleware('role:admin,formateur');
        Route::post('/{inscription}/certificat', [InscriptionController::class, 'uploadCertificat'])->middleware('role:admin,formateur');
        Route::post('/{inscription}/cancel', [InscriptionController::class, 'cancel']);
        Route::delete('/{inscription}', [InscriptionController::class, 'destroy'])->middleware('role:admin');
    });

    // Paiements routes
    Route::prefix('paiements')->group(function () {
        Route::get('/', [PaiementController::class, 'index']);
        Route::get('/statistics', [PaiementController::class, 'statistics'])->middleware('role:admin');
        Route::post('/online', [PaiementController::class, 'processOnlinePayment']);
        Route::post('/onsite', [PaiementController::class, 'processOnsitePayment'])->middleware('role:admin,formateur');
        Route::get('/{paiement}', [PaiementController::class, 'show']);
        Route::post('/{paiement}/refund', [PaiementController::class, 'refund'])->middleware('role:admin');
    });

    // Certificats routes
    Route::prefix('certificats')->group(function () {
        Route::get('/', [CertificatController::class, 'index']);
        Route::post('/', [CertificatController::class, 'store'])->middleware('role:admin,formateur');
        Route::post('/generate', [CertificatController::class, 'generateForUser'])->middleware('role:admin,formateur');
        Route::get('/{certificat}', [CertificatController::class, 'show']);
        Route::put('/{certificat}', [CertificatController::class, 'update'])->middleware('role:admin,formateur');
        Route::get('/{certificat}/download', [CertificatController::class, 'downloadPdf']);
        Route::delete('/{certificat}', [CertificatController::class, 'destroy'])->middleware('role:admin');
    });

    // Admin & Formateur routes
    Route::middleware('role:admin,formateur')->group(function () {
        
        // Users management
        Route::prefix('users')->group(function () {
            Route::get('/', [UserController::class, 'index']);
            Route::get('/statistics', [UserController::class, 'statistics']);
            Route::get('/formateurs', [UserController::class, 'formateurs']);
            Route::post('/', [UserController::class, 'store']);
            Route::get('/{user}', [UserController::class, 'show']);
            Route::put('/{user}', [UserController::class, 'update']);
            Route::delete('/{user}', [UserController::class, 'destroy'])->middleware('role:admin');
            Route::post('/{user}/toggle-active', [UserController::class, 'toggleActive'])->middleware('role:admin');
        });

        // Horaires management
        Route::prefix('horaires')->group(function () {
            Route::get('/', [HoraireController::class, 'index']);
            Route::post('/', [HoraireController::class, 'store']);
            Route::get('/formateur/{formateur}', [HoraireController::class, 'formateurHoraires']);
            Route::get('/{horaire}', [HoraireController::class, 'show']);
            Route::put('/{horaire}', [HoraireController::class, 'update']);
            Route::put('/{horaire}/status', [HoraireController::class, 'updateStatus']);
            Route::delete('/{horaire}', [HoraireController::class, 'destroy']);
        });
    });

    // Admin only routes
    Route::middleware('role:admin')->group(function () {
        
        // Formations management
        Route::prefix('formations')->group(function () {
            Route::get('/statistics', [FormationController::class, 'statistics']);
            Route::post('/', [FormationController::class, 'store']);
            Route::put('/{formation}', [FormationController::class, 'update']);
            Route::delete('/{formation}', [FormationController::class, 'destroy']);
            Route::post('/{formation}/toggle-active', [FormationController::class, 'toggleActive']);
            Route::post('/{formation}/toggle-featured', [FormationController::class, 'toggleFeatured']);
        });

        // Salles management
        Route::prefix('salles')->group(function () {
            Route::get('/', [SalleController::class, 'index']);
            Route::post('/', [SalleController::class, 'store']);
            Route::get('/available', [SalleController::class, 'getAvailable']);
            Route::get('/{salle}', [SalleController::class, 'show']);
            Route::put('/{salle}', [SalleController::class, 'update']);
            Route::delete('/{salle}', [SalleController::class, 'destroy']);
            Route::post('/{salle}/check-availability', [SalleController::class, 'checkAvailability']);
            Route::post('/{salle}/toggle-active', [SalleController::class, 'toggleActive']);
        });
    });
});
