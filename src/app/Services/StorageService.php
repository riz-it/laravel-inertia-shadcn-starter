<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

final class StorageService
{
    /** Stores a validated image under a generated filename on the private disk. */
    public function store(UploadedFile $file, string $directory): string
    {
        $path = $file->store($directory, 'local');

        if ($path === false) {
            throw ValidationException::withMessages(['photos' => 'Foto gagal diunggah. Silakan coba lagi.']);
        }

        return $path;
    }

    /** Streams a stored image after the caller has verified access to its record. */
    public function response(string $path): StreamedResponse
    {
        $disk = Storage::disk('local');
        abort_unless($disk->exists($path), 404);

        return $disk->response($path, headers: ['Cache-Control' => 'private, no-store']);
    }

    /**
     * Removes unreferenced uploads and reports cleanup failures.
     *
     * @param  list<string>  $paths
     */
    public function delete(array $paths): void
    {
        foreach ($paths as $path) {
            try {
                if (! Storage::disk('local')->delete($path)) {
                    throw new RuntimeException('Gagal menghapus berkas '.$path);
                }
            } catch (Throwable $exception) {
                report($exception);
            }
        }
    }
}
