<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('departments', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->text('description');
            $table->text('mandate');
            $table->string('type')->nullable();
            $table->string('parent_id')->nullable();
            $table->string('code')->nullable();
            $table->string('head_of_unit')->nullable();
            $table->boolean('deleted')->default(false);
            $table->string('deleted_at')->nullable();
            $table->string('deleted_by')->nullable();
        });

        Schema::create('news_items', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('title');
            $table->string('date');
            $table->text('summary');
            $table->string('department_id')->nullable();
            $table->string('category');
            $table->text('main_image')->nullable();
            $table->json('gallery')->nullable();
            $table->boolean('deleted')->default(false);
            $table->string('deleted_at')->nullable();
            $table->string('deleted_by')->nullable();
        });

        Schema::create('event_items', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('title');
            $table->string('date');
            $table->string('location');
            $table->string('department_id')->nullable();
            $table->text('main_image')->nullable();
            $table->json('gallery')->nullable();
            $table->boolean('deleted')->default(false);
            $table->string('deleted_at')->nullable();
            $table->string('deleted_by')->nullable();
        });

        Schema::create('documents', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('title');
            $table->string('type');
            $table->string('category_id')->nullable();
            $table->string('sub_category_id')->nullable();
            $table->string('date_posted');
            $table->string('size');
            $table->text('file_data')->nullable();
            $table->string('department_id')->nullable();
            $table->boolean('deleted')->default(false);
            $table->string('deleted_at')->nullable();
            $table->string('deleted_by')->nullable();
            $table->boolean('archived')->default(false);
            $table->string('archived_at')->nullable();
            $table->string('archived_by')->nullable();
        });

        Schema::create('officials', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->string('role');
            $table->string('department_id')->nullable();
            $table->string('type');
            $table->text('image_placeholder')->nullable();
            $table->text('profile')->nullable();
            $table->boolean('deleted')->default(false);
            $table->string('deleted_at')->nullable();
            $table->string('deleted_by')->nullable();
        });

        Schema::create('executive_role_categories', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->string('code');
            $table->text('description')->nullable();
            $table->integer('order_index')->nullable();
            $table->boolean('deleted')->default(false);
            $table->string('deleted_at')->nullable();
            $table->string('deleted_by')->nullable();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('timestamp');
            $table->string('user_id');
            $table->string('user_name');
            $table->string('user_role');
            $table->string('user_email');
            $table->string('action');
            $table->string('module');
            $table->text('details');
            $table->string('department_id')->nullable();
            $table->string('ip_address')->nullable();
        });

        Schema::create('vacancies', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('title');
            $table->string('category')->nullable();
            $table->string('department_id');
            $table->json('department_ids')->nullable();
            $table->string('deadline');
            $table->string('type')->nullable();
            $table->string('reference_no')->nullable();
            $table->text('description')->nullable();
            $table->json('requirements')->nullable();
            $table->integer('positions_count')->nullable();
            $table->text('file_data')->nullable();
            $table->string('file_size')->nullable();
            $table->integer('views_count')->nullable();
            $table->integer('downloads_count')->nullable();
            $table->string('date_posted')->nullable();
            $table->boolean('archived')->default(false);
            $table->string('archived_at')->nullable();
            $table->string('archived_by')->nullable();
            $table->boolean('deleted')->default(false);
            $table->string('deleted_at')->nullable();
            $table->string('deleted_by')->nullable();
        });

        Schema::create('tourist_sites', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->text('description');
            $table->string('location');
            $table->text('image_url');
            $table->json('gallery')->nullable();
            $table->string('department_id')->nullable();
            $table->boolean('archived')->default(false);
            $table->string('archived_at')->nullable();
            $table->string('archived_by')->nullable();
            $table->boolean('deleted')->default(false);
            $table->string('deleted_at')->nullable();
            $table->string('deleted_by')->nullable();
        });

        Schema::create('system_users', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('uid')->nullable()->unique();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password')->nullable();
            $table->string('payroll_number')->nullable();
            $table->string('role');
            $table->json('department_ids')->nullable();
            $table->string('status');
            $table->json('permissions');
            $table->string('created_at')->nullable();
            $table->string('last_login')->nullable();
            $table->rememberToken();
            $table->boolean('deleted')->default(false);
            $table->string('deleted_at')->nullable();
            $table->string('deleted_by')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('system_users');
        Schema::dropIfExists('tourist_sites');
        Schema::dropIfExists('vacancies');
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('executive_role_categories');
        Schema::dropIfExists('officials');
        Schema::dropIfExists('documents');
        Schema::dropIfExists('event_items');
        Schema::dropIfExists('news_items');
        Schema::dropIfExists('departments');
    }
};
