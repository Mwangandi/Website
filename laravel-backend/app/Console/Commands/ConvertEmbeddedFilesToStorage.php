<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ConvertEmbeddedFilesToStorage extends Command
{
    protected $signature = 'convert:embedded-files {--dry-run} {--limit=0} {--tables=}';

    protected $description = 'Scan configured tables for embedded data-URI fields, save them to storage, and update rows.';

    private array $map = [
        'news_items' => ['main_image', 'gallery'],
        'event_items' => ['main_image', 'gallery'],
        'documents' => ['file_data'],
        'vacancies' => ['file_data'],
        'tourist_sites' => ['image_url', 'gallery'],
        'officials' => ['image_placeholder'],
    ];

    public function handle(): int
    {
        $dry = $this->option('dry-run');
        $limit = (int) $this->option('limit');
        $tablesOpt = $this->option('tables');

        $tables = $tablesOpt ? array_map('trim', explode(',', $tablesOpt)) : array_keys($this->map);

        foreach ($tables as $table) {
            if (! isset($this->map[$table])) {
                $this->warn("Skipping unknown table: $table");
                continue;
            }

            $this->info("Processing table: $table");
            $columns = $this->map[$table];

            $query = DB::table($table)->select(array_merge(['id'], $columns));
            if ($limit > 0) {
                $query->limit($limit);
            }

            $rows = $query->get();
            foreach ($rows as $row) {
                $updates = [];
                foreach ($columns as $col) {
                    if (! property_exists($row, $col)) {
                        continue;
                    }

                    $value = $row->{$col};
                    if (is_null($value) || $value === '') {
                        continue;
                    }

                    if ($this->isDataUri($value)) {
                        $disk = $this->guessDiskForColumn($col, $table);
                        $url = $this->saveDataUri($value, $disk);
                        $updates[$col] = $url;
                        $this->line("  -> Converted $col for id={$row->id} to $url");
                        continue;
                    }

                    // try JSON arrays
                    $decoded = json_decode($value, true);
                    if (is_array($decoded)) {
                        $changed = false;
                        $out = [];
                        foreach ($decoded as $k => $v) {
                            if ($this->isDataUri($v)) {
                                $disk = $this->guessDiskForColumn($col, $table);
                                $out[$k] = $this->saveDataUri($v, $disk);
                                $changed = true;
                                $this->line("  -> Converted item $k in $col for id={$row->id}");
                            } else {
                                $out[$k] = $v;
                            }
                        }

                        if ($changed) {
                            $updates[$col] = json_encode(array_values($out));
                        }
                    }
                }

                if (! empty($updates)) {
                    if ($dry) {
                        $this->info('Dry-run: would update id=' . $row->id . ' with ' . json_encode($updates));
                    } else {
                        DB::table($table)->where('id', $row->id)->update($updates);
                        $this->info('Updated id=' . $row->id);
                    }
                }
            }
        }

        $this->info('Done.');
        return 0;
    }

    private function isDataUri($v): bool
    {
        return is_string($v) && str_starts_with($v, 'data:');
    }

    private function guessDiskForColumn(string $col, string $table): string
    {
        $lower = strtolower($col);
        if (str_contains($lower, 'file') || $table === 'documents' || $table === 'vacancies') {
            return 'assets_documents';
        }

        return 'assets_images';
    }

    private function saveDataUri(string $dataUri, string $disk): string
    {
        if (! preg_match('/^data:([^;]+);base64,(.*)$/s', $dataUri, $m)) {
            throw new \RuntimeException('Invalid data URI');
        }

        $mime = $m[1];
        $b64 = $m[2];
        $ext = 'bin';
        if (str_contains($mime, '/')) {
            [$t, $s] = explode('/', $mime, 2);
            $ext = $s === 'jpeg' ? 'jpg' : preg_replace('/[^a-z0-9]+/i', '-', $s);
        }

        $filename = (string) Str::uuid() . '.' . $ext;
        $contents = base64_decode($b64);
        Storage::disk($disk)->put($filename, $contents);
        return Storage::disk($disk)->url($filename);
    }
}
