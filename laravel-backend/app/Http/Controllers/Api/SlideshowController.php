<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SlideshowItem;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class SlideshowController extends Controller
{
    public function index()
    {
        $items = SlideshowItem::orderBy('order_index')->get();
        return response()->json($items);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'nullable|string|max:255',
            'caption' => 'nullable|string',
            'image_url' => 'required|string',
            'order_index' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $this->persistImageDataUri($validated, 'image_url');

        $item = SlideshowItem::create([
            'id' => (string) Str::uuid(),
            'title' => $validated['title'] ?? null,
            'caption' => $validated['caption'] ?? null,
            'image_url' => $validated['image_url'],
            'order_index' => $validated['order_index'] ?? 0,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return response()->json($item, 201);
    }

    public function update(string $id, Request $request)
    {
        $item = SlideshowItem::find($id);
        if (! $item) {
            return response()->json(['error' => 'Slide not found'], 404);
        }

        $validated = $request->validate([
            'title' => 'nullable|string|max:255',
            'caption' => 'nullable|string',
            'image_url' => 'required|string',
            'order_index' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $this->persistImageDataUri($validated, 'image_url');

        $item->update([
            'title' => $validated['title'] ?? $item->title,
            'caption' => $validated['caption'] ?? $item->caption,
            'image_url' => $validated['image_url'],
            'order_index' => $validated['order_index'] ?? $item->order_index,
            'is_active' => $validated['is_active'] ?? $item->is_active,
        ]);

        return response()->json($item);
    }

    public function destroy(string $id)
    {
        $item = SlideshowItem::find($id);
        if (! $item) {
            return response()->json(['error' => 'Slide not found'], 404);
        }

        $item->delete();

        return response()->json(['success' => true]);
    }

    public function reorder(Request $request)
    {
        $validated = $request->validate([
            'order' => 'required|array',
            'order.*.id' => 'required|string|distinct',
            'order.*.order_index' => 'required|integer',
        ]);

        foreach ($validated['order'] as $entry) {
            SlideshowItem::where('id', $entry['id'])->update(['order_index' => $entry['order_index']]);
        }

        return response()->json(['success' => true]);
    }

    private function persistImageDataUri(array &$data, string $field): void
    {
        if (isset($data[$field]) && is_string($data[$field]) && str_starts_with($data[$field], 'data:')) {
            $data[$field] = $this->saveDataUriToDisk($data[$field], 'images');
        }
    }

    private function saveDataUriToDisk(string $dataUri, string $disk): string
    {
        if (! preg_match('/^data:([^;]+);base64,(.*)$/s', $dataUri, $matches)) {
            throw new \RuntimeException('Invalid data URI');
        }

        $mime = $matches[1];
        $b64 = $matches[2];
        $ext = 'bin';
        if (str_contains($mime, '/')) {
            [$type, $sub] = explode('/', $mime, 2);
            $ext = $sub === 'jpeg' ? 'jpg' : preg_replace('/[^a-z0-9]+/i', '-', $sub);
        }

        $filename = (string) Str::uuid() . '.' . $ext;
        $contents = base64_decode($b64);
        Storage::disk($disk)->put($filename, $contents);

        return Storage::disk($disk)->url($filename);
    }
}
