<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class UploadController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'file' => 'required|file|max:10240',
            'type' => 'required|string|in:image,document',
        ]);

        $file = $request->file('file');
        $type = $request->input('type');
        $disk = $type === 'image' ? 'images' : 'assets_documents';

        $extension = $file->extension() ?: 'bin';
        $filename = Str::uuid() . '.' . $extension;
        $path = Storage::disk($disk)->putFileAs('', $file, $filename);

        if (! $path) {
            return response()->json(['error' => 'Unable to store uploaded file.'], 500);
        }

        $url = Storage::disk($disk)->url($path);

        return response()->json([
            'success' => true,
            'url' => $url,
            'path' => $path,
        ]);
    }
}
