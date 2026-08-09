<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Official extends Model
{
    protected $table = 'officials';
    public $timestamps = false;
    protected $fillable = [
        'id',
        'name',
        'role',
        'department_id',
        'type',
        'image_placeholder',
        'profile',
        'deleted',
        'deleted_at',
        'deleted_by',
    ];

    protected $casts = [
        'deleted' => 'boolean',
    ];
}
