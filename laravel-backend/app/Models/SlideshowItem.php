<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SlideshowItem extends Model
{
    protected $table = 'slideshow_items';
    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'title',
        'caption',
        'image_url',
        'order_index',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'order_index' => 'integer',
    ];
}
