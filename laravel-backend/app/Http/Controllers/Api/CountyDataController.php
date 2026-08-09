<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Department;
use App\Models\Document;
use App\Models\EventItem;
use App\Models\ExecutiveRoleCategory;
use App\Models\NewsItem;
use App\Models\Official;
use App\Models\SystemUser;
use App\Models\TouristSite;
use App\Models\Vacancy;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class CountyDataController extends Controller
{
    private array $modelMap = [
        'departments' => Department::class,
        'newsItems' => NewsItem::class,
        'eventItems' => EventItem::class,
        'documents' => Document::class,
        'officials' => Official::class,
        'vacancies' => Vacancy::class,
        'touristSites' => TouristSite::class,
        'systemUsers' => SystemUser::class,
        'executiveRoleCategories' => ExecutiveRoleCategory::class,
        'auditLogs' => AuditLog::class,
    ];

    public function index()
    {
        $payload = [];

        foreach ($this->modelMap as $key => $model) {
            $payload[$key] = $model::all()->toArray();
        }

        return response()->json($payload);
    }

    public function store(string $table, Request $request)
    {
        if (! array_key_exists($table, $this->modelMap)) {
            return response()->json(['error' => 'Table not found'], 404);
        }

        $modelClass = $this->modelMap[$table];
        $data = $this->normalizeKeys($request->all());

        if (empty($data['id'])) {
            return response()->json(['error' => 'Missing id'], 422);
        }

        $record = $modelClass::find($data['id']);
        $action = 'UPDATE';
        $details = sprintf('%s record %s', ucfirst($table), $data['id']);

        if (! $record) {
            $action = 'CREATE';
            $details = sprintf('Created %s record: %s', ucfirst($table), $data['id']);
        } else {
            if (isset($data['archived']) && $record->archived !== $data['archived']) {
                $action = $data['archived'] ? 'ARCHIVE' : 'RESTORE';
                $details = sprintf('%s %s record: %s', $data['archived'] ? 'Archived' : 'Unarchived', ucfirst($table), $data['id']);
            }
            if (isset($data['deleted']) && $record->deleted !== $data['deleted']) {
                $action = $data['deleted'] ? 'SOFT_DELETE' : 'RESTORE';
                $details = sprintf('%s %s record: %s', $data['deleted'] ? 'Soft-deleted' : 'Restored', ucfirst($table), $data['id']);
            }
        }

        $dataWithoutAudit = collect($data)->except([
            'audit_user_id',
            'audit_user_name',
            'audit_user_role',
            'audit_user_email',
        ])->toArray();

        // Persist any embedded base64/data-URI files to storage and replace with URLs
        $dataWithoutAudit = $this->persistFilesInPayload($dataWithoutAudit, $table);

        $modelClass::updateOrCreate(['id' => $data['id']], $dataWithoutAudit);

        $this->createAuditLog($action, $table, $details, $request, $data['department_id'] ?? null);

        return response()->json(['success' => true]);
    }

    private function createAuditLog(string $action, string $table, string $details, Request $request, ?string $departmentId = null): void
    {
        $userId = $request->input('audit_user_id', 'system');
        $userName = $request->input('audit_user_name', 'System Admin');
        $userRole = $request->input('audit_user_role', 'System');
        $userEmail = $request->input('audit_user_email', 'system@taita-taveta.go.ke');

        AuditLog::create([
            'id' => (string) Str::uuid(),
            'timestamp' => now()->format('Y-m-d H:i:s'),
            'user_id' => $userId,
            'user_name' => $userName,
            'user_role' => $userRole,
            'user_email' => $userEmail,
            'action' => $action,
            'module' => $this->getModuleName($table),
            'details' => $details,
            'department_id' => $departmentId,
            'ip_address' => $request->ip(),
        ]);
    }

    private function getModuleName(string $table): string
    {
        return match ($table) {
            'departments' => 'Departments',
            'newsItems' => 'News',
            'eventItems' => 'Events',
            'documents' => 'Documents',
            'officials' => 'Leadership',
            'vacancies' => 'Vacancies',
            'touristSites' => 'Tourism',
            'systemUsers' => 'Users',
            'executiveRoleCategories' => 'System',
            'auditLogs' => 'System',
            default => 'System',
        };
    }

    private function normalizeKeys(array $data): array
    {
        return collect($data)->mapWithKeys(function ($value, $key) {
            $snakeKey = Str::snake($key);

            if (is_array($value)) {
                if (Arr::isAssoc($value)) {
                    return [$snakeKey => $this->normalizeKeys($value)];
                }

                return [$snakeKey => array_map(function ($item) {
                    return is_array($item) && Arr::isAssoc($item) ? $this->normalizeKeys($item) : $item;
                }, $value)];
            }

            return [$snakeKey => $value];
        })->toArray();
    }

    private function persistFilesInPayload(array $data, string $table): array
    {
        $processValue = function ($value, $key = null) use (&$processValue, $table) {
            // strings: data URIs -> persist; arrays: recurse
            if (is_string($value)) {
                if (str_starts_with($value, 'data:')) {
                    // determine disk: documents for file_data or table documents, else images
                    $isDocument = false;
                    $lowerKey = strtolower((string) $key);
                    if (strpos($lowerKey, 'file') !== false || $lowerKey === 'file_data' || $table === 'documents' || $table === 'vacancies') {
                        $isDocument = true;
                    }

                    $disk = $isDocument ? 'assets_documents' : 'images';
                    try {
                        return $this->saveDataUriToDisk($value, $disk);
                    } catch (\Throwable $e) {
                        // fallback: return original value on failure
                        return $value;
                    }
                }

                return $value;
            }

            if (is_array($value)) {
                // numeric arrays (gallery/slides) or associative arrays
                $out = [];
                foreach ($value as $k => $v) {
                    $out[$k] = $processValue($v, $k);
                }
                return $out;
            }

            return $value;
        };

        $result = [];
        foreach ($data as $k => $v) {
            $result[$k] = $processValue($v, $k);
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

    public function destroy(string $table, string $id, Request $request)
    {
        if (! array_key_exists($table, $this->modelMap)) {
            return response()->json(['error' => 'Table not found'], 404);
        }

        $modelClass = $this->modelMap[$table];
        $permanent = $request->query('permanent') === 'true';

        if ($permanent) {
            $record = $modelClass::where('id', $id)->first();
            if ($record) {
                $record->delete();
            }
        } else {
            $record = $modelClass::where('id', $id)->first();
            if ($record && in_array('deleted', $record->getFillable(), true)) {
                $record->update([ 'deleted' => true ]);
            }
        }

        return response()->json(['success' => true]);
    }
}
