<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NewsItem extends Model
{
    protected $table = 'news_items';
    public $timestamps = false;
    protected $fillable = [
        'id',
        'title',
        'date',
        'summary',
        'department_id',
        'category',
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
