<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class SystemUser extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $table = 'system_users';
    public $timestamps = false;

    protected $fillable = [
        'id',
        'uid',
        'name',
        'email',
        'password',
        'payroll_number',
        'role',
        'department_ids',
        'status',
        'permissions',
        'created_at',
        'last_login',
        'deleted',
        'deleted_at',
        'deleted_by',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'department_ids' => 'array',
        'permissions' => 'array',
        'deleted' => 'boolean',
        'password' => 'hashed',
    ];
}
