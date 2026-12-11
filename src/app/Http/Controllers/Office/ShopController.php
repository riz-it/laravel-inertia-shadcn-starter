<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveShopRequest;
use App\Services\ReceiptService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class ShopController extends Controller
{
    /** Wires the shop profile and template store. */
    public function __construct(private readonly ReceiptService $receipts) {}

    /** Presents company details and supported template variables. */
    public function edit(): Response
    {
        return Inertia::render('office/shop-profile', ['shop' => $this->receipts->settings(), 'variables' => ReceiptService::VARIABLES]);
    }

    /** Returns a preview of the submitted draft without saving the shop profile. */
    public function preview(SaveShopRequest $request): JsonResponse
    {
        return response()->json($this->receipts->preview(
            (string) $request->string('name'),
            (string) $request->string('address'),
            (string) $request->string('phone'),
            $request->printTemplate(),
            $request->whatsappTemplate(),
            (string) $request->string('channel'),
        ), headers: ['Cache-Control' => 'private, no-store']);
    }

    /** Saves an authorized change to the company profile and receipt template. */
    public function update(SaveShopRequest $request): RedirectResponse
    {
        $this->receipts->save(
            (string) $request->string('name'),
            (string) $request->string('address'),
            (string) $request->string('phone'),
            $request->printTemplate(),
            $request->whatsappTemplate(),
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengaturan toko disimpan.']);

        return back();
    }
}
