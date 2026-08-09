<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    protected $table = 'site_settings';
    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'key',
        'title',
        'body',
        'image_url',
        'is_active',
        'payload',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'payload' => 'array',
    ];
}
