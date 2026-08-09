<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    protected $table = 'documents';
    public $timestamps = false;
    protected $fillable = [
        'id',
        'title',
        'type',
        'category_id',
        'sub_category_id',
        'date_posted',
        'size',
        'file_data',
        'department_id',
        'deleted',
        'deleted_at',
        'deleted_by',
        'archived',
        'archived_at',
        'archived_by',
    ];

    protected $casts = [
        'deleted' => 'boolean',
        'archived' => 'boolean',
    ];
}
