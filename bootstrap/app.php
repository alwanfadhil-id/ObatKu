<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        // Register alias RBAC middleware (sesuai implementation_plan.md)
        $middleware->alias([
            'admin' => \App\Http\Middleware\EnsureUserIsAdmin::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        /**
         * Standardized Error Handling (sesuai implementation_plan.md):
         * Laravel HTTP exceptions diteruskan ke Inertia untuk me-render
         * custom Error Pages di React tanpa layar crash.
         */
        $exceptions->respond(function (Response $response, \Throwable $exception, Request $request) {
            // Hanya tangani Inertia requests (web, bukan API/JSON)
            if (! $request->inertia()) {
                return $response;
            }

            $statusCode = $response->getStatusCode();

            // Hanya intercept error page yang perlu custom UI
            if (! in_array($statusCode, [403, 404, 419, 500, 503])) {
                return $response;
            }

            return Inertia::render('Error', [
                'status'  => $statusCode,
                'message' => match ($statusCode) {
                    403     => 'Akses ditolak. Anda tidak memiliki izin.',
                    404     => 'Halaman tidak ditemukan.',
                    419     => 'Sesi telah berakhir, silakan refresh halaman.',
                    503     => 'Layanan sedang dalam pemeliharaan.',
                    default => 'Terjadi kesalahan pada server.',
                },
            ])->toResponse($request)->setStatusCode($statusCode);
        });
    })->create();
