<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Vacancy extends Model
{
    protected $table = 'vacancies';
    public $timestamps = false;
    protected $fillable = [
        'id',
        'title',
        'category',
        'department_id',
        'department_ids',
        'deadline',
        'type',
        'reference_no',
        'description',
        'requirements',
        'positions_count',
        'file_data',
        'file_size',
        'views_count',
        'downloads_count',
        'date_posted',
        'archived',
        'archived_at',
        'archived_by',
        'deleted',
        'deleted_at',
        'deleted_by',
    ];

    protected $casts = [
        'department_ids' => 'array',
        'requirements' => 'array',
        'archived' => 'boolean',
        'deleted' => 'boolean',
    ];
}
