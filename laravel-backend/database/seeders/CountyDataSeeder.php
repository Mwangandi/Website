<?php

namespace Database\Seeders;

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
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class CountyDataSeeder extends Seeder
{
    public function run(): void
    {
        $path = storage_path('app/county-data.json');

        if (! file_exists($path)) {
            $this->command->info('No county-data.json file found; skipping seed.');
            return;
        }

        $payload = json_decode(file_get_contents($path), true);

        $modelMap = [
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

        foreach ($modelMap as $table => $modelClass) {
            if (empty($payload[$table]) || ! is_array($payload[$table])) {
                continue;
            }

            foreach ($payload[$table] as $item) {
                $modelClass::updateOrCreate(['id' => $item['id']], $this->normalizeKeys($item));
            }
        }
    }

    protected function normalizeKeys(array $data): array
    {
        return collect($data)->mapWithKeys(function ($value, $key) {
            $snakeKey = \Illuminate\Support\Str::snake($key);

            if (is_array($value)) {
                if (\Illuminate\Support\Arr::isAssoc($value)) {
                    return [$snakeKey => $this->normalizeKeys($value)];
                }

                return [$snakeKey => array_map(function ($item) {
                    return is_array($item) && \Illuminate\Support\Arr::isAssoc($item)
                        ? $this->normalizeKeys($item)
                        : $item;
                }, $value)];
            }

            return [$snakeKey => $value];
        })->toArray();
    }
}
