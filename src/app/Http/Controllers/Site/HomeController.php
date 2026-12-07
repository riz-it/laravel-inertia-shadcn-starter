<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

final class HomeController extends Controller
{
    /**
     * Renders the public home page.
     */
    public function index(): Response
    {
        return Inertia::render('site/home');
    }
}
