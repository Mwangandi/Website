<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    protected $table = 'audit_logs';
    public $timestamps = false;
    protected $fillable = [
        'id',
        'timestamp',
        'user_id',
        'user_name',
        'user_role',
        'user_email',
        'action',
        'module',
        'details',
        'department_id',
        'ip_address',
    ];
}
