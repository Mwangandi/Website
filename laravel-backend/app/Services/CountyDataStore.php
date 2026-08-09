<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;

class CountyDataStore
{
    protected string $path = 'county-data.json';

    public function all(): array
    {
        $payload = $this->read();

        return $payload;
    }

    public function upsert(string $table, array $item): void
    {
        $payload = $this->read();
        $rows = $payload[$table] ?? [];

        $existingIndex = collect($rows)->search(fn (array $row) => ($row['id'] ?? null) === ($item['id'] ?? null));

        if ($existingIndex !== false) {
            $rows[$existingIndex] = $item;
        } else {
            $rows[] = $item;
        }

        $payload[$table] = $rows;
        $this->write($payload);
    }

    public function delete(string $table, string $id): void
    {
        $payload = $this->read();
        $rows = $payload[$table] ?? [];
        $payload[$table] = array_values(array_filter($rows, fn (array $row) => ($row['id'] ?? null) !== $id));
        $this->write($payload);
    }

    protected function read(): array
    {
        $content = Storage::disk('local')->get($this->path);

        return json_decode($content, true) ?: [];
    }

    protected function write(array $payload): void
    {
        Storage::disk('local')->put($this->path, json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }
}
