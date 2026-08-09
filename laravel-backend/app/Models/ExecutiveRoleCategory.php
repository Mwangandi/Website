<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExecutiveRoleCategory extends Model
{
    protected $table = 'executive_role_categories';
    public $timestamps = false;
    protected $fillable = [
        'id',
        'name',
        'code',
        'description',
        'order_index',
        'deleted',
        'deleted_at',
        'deleted_by',
    ];

    protected $casts = [
        'deleted' => 'boolean',
    ];
}
