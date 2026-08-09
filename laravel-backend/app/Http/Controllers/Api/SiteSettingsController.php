<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class SiteSettingsController extends Controller
{
    public function index()
    {
        $settings = SiteSetting::all()->keyBy('key')->map(function ($item) {
            return $this->formatSettingValue($item);
        });

        return response()->json($settings);
    }

    public function show(string $key)
    {
        $setting = SiteSetting::where('key', $key)->first();
        if (! $setting) {
            return response()->json(['key' => $key, 'value' => null]);
        }

        return response()->json(['key' => $setting->key, 'value' => $this->formatSettingValue($setting)]);
    }

    public function update(string $key, Request $request)
    {
        $payload = $request->input('value');
        if (! is_array($payload)) {
            return response()->json([
                'message' => 'Invalid value payload, expected JSON object.',
                'errors' => ['value' => ['Invalid payload.']],
            ], 422);
        }

        $validator = validator(['value' => $payload], [
            'value' => 'required|array',
            'value.title' => 'nullable|string|max:255',
            'value.body' => 'nullable|string',
            'value.image_url' => 'nullable|string',
            'value.is_active' => 'nullable|boolean',
            'value.payload' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json(['message' => 'Validation failed.', 'errors' => $validator->errors()->messages()], 422);
        }

        // Preserve all submitted governor message fields and other custom values
        // instead of stripping unknown keys via validated().
        $validatedPayload = $this->persistFilesInPayload($payload);

        $storeData = ['payload' => $validatedPayload];

        if (array_key_exists('title', $validatedPayload)) {
            $storeData['title'] = $validatedPayload['title'];
        }

        if (array_key_exists('body', $validatedPayload)) {
            $storeData['body'] = $validatedPayload['body'];
        }

        if (array_key_exists('is_active', $validatedPayload)) {
            $storeData['is_active'] = $validatedPayload['is_active'];
        }

        if (array_key_exists('image_url', $validatedPayload)) {
            $imageUrl = $validatedPayload['image_url'];
            if (is_string($imageUrl) && str_starts_with($imageUrl, 'data:')) {
                $imageUrl = $this->saveDataUriToDisk($imageUrl, 'images');
            }
            $storeData['image_url'] = $imageUrl;
        }

        $setting = SiteSetting::firstOrNew(['key' => $key]);
        if (! $setting->exists) {
            $setting->id = (string) Str::uuid();
        }
        $setting->fill($storeData);
        $setting->save();

        return response()->json(['success' => true, 'key' => $setting->key, 'value' => $this->formatSettingValue($setting)]);
    }

    private function formatSettingValue(SiteSetting $setting): array
    {
        $value = $setting->payload ?? [];

        if ($setting->title !== null) {
            $value['title'] = $setting->title;
        }

        if ($setting->body !== null) {
            $value['body'] = $setting->body;
            $value['message'] = $setting->body;
        }

        if ($setting->image_url !== null) {
            $value['image_url'] = $setting->image_url;
            $value['imageUrl'] = $setting->image_url;
        }

        if ($setting->is_active !== null) {
            $value['is_active'] = $setting->is_active;
        }

        return $value;
    }

    private function persistFilesInPayload(array $data): array
    {
        $process = function ($value, $key = null) use (&$process) {
            if (is_string($value)) {
                if (str_starts_with($value, 'data:')) {
                    $disk = (strpos(strtolower((string) $key), 'file') !== false || strpos(strtolower((string) $key), 'document') !== false)
                        ? 'assets_documents'
                        : 'assets_images';
                    try {
                        return $this->saveDataUriToDisk($value, $disk);
                    } catch (\Throwable $e) {
                        return $value;
                    }
                }

                return $value;
            }

            if (is_array($value)) {
                $out = [];
                foreach ($value as $k => $v) {
                    $out[$k] = $process($v, $k);
                }
                return $out;
            }

            return $value;
        };

        $result = [];
        foreach ($data as $key => $value) {
            $result[$key] = $process($value, $key);
        }

        return $result;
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
