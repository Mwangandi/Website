<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TouristSite extends Model
{
    protected $table = 'tourist_sites';
    public $timestamps = false;
    protected $fillable = [
        'id',
        'name',
        'description',
        'location',
        'image_url',
        'gallery',
        'department_id',
        'archived',
        'archived_at',
        'archived_by',
        'deleted',
        'deleted_at',
        'deleted_by',
    ];

    protected $casts = [
        'gallery' => 'array',
        'archived' => 'boolean',
        'deleted' => 'boolean',
    ];
}
