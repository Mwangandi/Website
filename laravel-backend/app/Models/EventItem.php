<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EventItem extends Model
{
    protected $table = 'event_items';
    public $timestamps = false;
    protected $fillable = [
        'id',
        'title',
        'date',
        'location',
        'department_id',
        'main_image',
        'gallery',
        'deleted',
        'deleted_at',
        'deleted_by',
    ];

    protected $casts = [
        'gallery' => 'array',
        'deleted' => 'boolean',
    ];
}
