<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Department extends Model
{
    protected $table = 'departments';
    public $timestamps = false;
    protected $fillable = [
        'id',
        'name',
        'description',
        'mandate',
        'type',
        'parent_id',
        'code',
        'head_of_unit',
        'deleted',
        'deleted_at',
        'deleted_by',
    ];
}
