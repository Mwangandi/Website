import { relations } from 'drizzle-orm';
import { boolean, integer, jsonb, pgTable, serial, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const touristSites = pgTable('tourist_sites', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  location: text('location').notNull(),
  imageUrl: text('image_url').notNull(),
  gallery: jsonb('gallery').$type<string[]>(),
  departmentId: text('department_id'),
  archived: boolean('archived').default(false),
  archivedAt: text('archived_at'),
  archivedBy: text('archived_by'),
  deleted: boolean('deleted').default(false),
  deletedAt: text('deleted_at'),
  deletedBy: text('deleted_by'),
});

export const systemUsers = pgTable('system_users', {
  id: text('id').primaryKey(),
  uid: text('uid').unique(), // Firebase Auth UID
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  payrollNumber: text('payroll_number'),
  role: text('role').notNull(),
  departmentIds: jsonb('department_ids').$type<string[]>(),
  status: text('status').notNull(),
  permissions: jsonb('permissions').notNull(),
  createdAt: text('created_at'),
  lastLogin: text('last_login'),
  deleted: boolean('deleted').default(false),
  deletedAt: text('deleted_at'),
  deletedBy: text('deleted_by'),
});

export const departments = pgTable('departments', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  mandate: text('mandate').notNull(),
  type: text('type'),
  parentId: text('parent_id'),
  code: text('code'),
  headOfUnit: text('head_of_unit'),
  deleted: boolean('deleted').default(false),
  deletedAt: text('deleted_at'),
  deletedBy: text('deleted_by'),
});

export const newsItems = pgTable('news_items', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  date: text('date').notNull(),
  summary: text('summary').notNull(),
  departmentId: text('department_id'),
  category: text('category').notNull(),
  mainImage: text('main_image'),
  gallery: jsonb('gallery').$type<string[]>(),
  deleted: boolean('deleted').default(false),
  deletedAt: text('deleted_at'),
  deletedBy: text('deleted_by'),
});

export const eventItems = pgTable('event_items', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  date: text('date').notNull(),
  location: text('location').notNull(),
  departmentId: text('department_id'),
  mainImage: text('main_image'),
  gallery: jsonb('gallery').$type<string[]>(),
  deleted: boolean('deleted').default(false),
  deletedAt: text('deleted_at'),
  deletedBy: text('deleted_by'),
});

export const documents = pgTable('documents', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  type: text('type').notNull(),
  categoryId: text('category_id'),
  subCategoryId: text('sub_category_id'),
  datePosted: text('date_posted').notNull(),
  size: text('size').notNull(),
  fileData: text('file_data'),
  departmentId: text('department_id'),
  deleted: boolean('deleted').default(false),
  deletedAt: text('deleted_at'),
  deletedBy: text('deleted_by'),
  archived: boolean('archived').default(false),
  archivedAt: text('archived_at'),
  archivedBy: text('archived_by'),
});

export const officials = pgTable('officials', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  departmentId: text('department_id'),
  type: text('type').notNull(),
  imagePlaceholder: text('image_placeholder'),
  profile: text('profile'),
  deleted: boolean('deleted').default(false),
  deletedAt: text('deleted_at'),
  deletedBy: text('deleted_by'),
});

export const executiveRoleCategories = pgTable('executive_role_categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  code: text('code').notNull(),
  description: text('description'),
  orderIndex: integer('order_index'),
  deleted: boolean('deleted').default(false),
  deletedAt: text('deleted_at'),
  deletedBy: text('deleted_by'),
});

export const auditLogs = pgTable('audit_logs', {
  id: text('id').primaryKey(),
  timestamp: text('timestamp').notNull(),
  userId: text('user_id').notNull(),
  userName: text('user_name').notNull(),
  userRole: text('user_role').notNull(),
  userEmail: text('user_email').notNull(),
  action: text('action').notNull(),
  module: text('module').notNull(),
  details: text('details').notNull(),
  departmentId: text('department_id'),
  ipAddress: text('ip_address'),
});

export const vacancies = pgTable('vacancies', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category'),
  departmentId: text('department_id').notNull(),
  departmentIds: jsonb('department_ids').$type<string[]>(),
  deadline: text('deadline').notNull(),
  type: text('type'),
  referenceNo: text('reference_no'),
  description: text('description'),
  requirements: jsonb('requirements').$type<string[]>(),
  positionsCount: integer('positions_count'),
  fileData: text('file_data'),
  fileSize: text('file_size'),
  viewsCount: integer('views_count'),
  downloadsCount: integer('downloads_count'),
  datePosted: text('date_posted'),
  archived: boolean('archived').default(false),
  archivedAt: text('archived_at'),
  archivedBy: text('archived_by'),
  deleted: boolean('deleted').default(false),
  deletedAt: text('deleted_at'),
  deletedBy: text('deleted_by'),
});
