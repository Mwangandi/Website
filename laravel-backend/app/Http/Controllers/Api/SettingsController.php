<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class SettingsController extends Controller
{
    public function show(string $key)
    {
        $setting = Setting::find($key);

        if (! $setting) {
            return response()->json(['key' => $key, 'value' => null]);
        }

        return response()->json(['key' => $setting->key, 'value' => $setting->value]);
    }

    public function update(string $key, Request $request)
    {
        $data = $request->input('value');

        if (! is_array($data)) {
            return response()->json(['error' => 'Invalid value payload, expected JSON object.'], 422);
        }
        // persist any embedded data-URI files in the value payload
        $data = $this->persistFilesInValue($data);

        $setting = Setting::updateOrCreate(
            ['key' => $key],
            ['value' => $data]
        );

        return response()->json(['success' => true, 'key' => $setting->key, 'value' => $setting->value]);
    }

    public function index()
    {
        $settings = Setting::all()->pluck('value', 'key');

        return response()->json($settings);
    }

    private function persistFilesInValue(array $data): array
    {
        $process = function ($value, $key = null) use (&$process) {
            if (is_string($value)) {
                if (str_starts_with($value, 'data:')) {
                    // choose disk based on key hints
                    $lowerKey = strtolower((string) $key);
                    $disk = (strpos($lowerKey, 'file') !== false || strpos($lowerKey, 'document') !== false) ? 'assets_documents' : 'assets_images';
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
        foreach ($data as $k => $v) {
            $result[$k] = $process($v, $k);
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
