export type UserRole = 'Super Admin' | 'Communication Officer' | 'Department Admin' | 'Auditor';

export interface UserPermissions {
  canAdd: boolean;
  canEdit: boolean;
  canSoftDelete: boolean;
  canHardDelete: boolean;
  canManageUsers: boolean;
  canManageGlobalSettings: boolean;
}

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  payrollNumber?: string;
  password?: string;
  role: UserRole;
  departmentIds: string[]; // e.g. ['dept-2'] for Health Services or ['*'] for all
  status: 'Active' | 'Suspended';
  createdAt: string;
  lastLogin?: string;
  permissions: UserPermissions;
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  date: string;
  summary: string;
  departmentId?: string;
  category: 'Press Release' | 'General' | 'Notice';
  mainImage?: string;
  gallery?: string[];
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
}

export interface EventItem {
  id: string;
  title: string;
  date: string;
  location: string;
  departmentId?: string;
  mainImage?: string;
  gallery?: string[];
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  mandate: string;
  type?: 'Department' | 'Directorate' | 'Unit';
  parentId?: string; // ID of parent Department (for Directorate) or parent Directorate/Department (for Unit)
  code?: string;
  headOfUnit?: string;
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
}

export interface DocumentCategory {
  id: string;
  name: string;
  code?: string;
  parentId?: string; // If set, this is a sub-category under parentId
  description?: string;
  orderIndex?: number;
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
}

export interface ExecutiveRoleCategory {
  id: string;
  name: string;
  code: string;
  description?: string;
  orderIndex?: number;
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
}

export interface Official {
  id: string;
  name: string;
  role: string;
  departmentId?: string;
  type: string;
  imagePlaceholder?: string;
  profile?: string;
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
}

export interface HeroActionButton {
  id: string;
  label: string;
  url: string;
  color: 'green' | 'orange' | 'gold' | 'dark' | 'white';
}

export interface HeroContent {
  welcomeTag: string;
  title: string;
  titleColor?: 'text-white' | 'text-orange-400' | 'text-amber-300' | 'text-green-400';
  subtitle: string;
  slides: string[];
  actionButtons?: HeroActionButton[];
}

export interface SlideshowItem {
  id: string;
  title?: string;
  caption?: string;
  imageUrl: string;
  orderIndex: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CountyBranding {
  logoUrl?: string;
  countyName: string;
  countyTagline: string;
  motto?: string;
}

export interface TouristSite {
  id: string;
  name: string;
  description: string;
  location: string;
  imageUrl: string;
  gallery?: string[];
  departmentId?: string;
  archived?: boolean;
  archivedAt?: string;
  archivedBy?: string;
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
}

export interface Document {
  id: string;
  title: string;
  type: string;
  categoryId?: string;
  subCategoryId?: string;
  datePosted: string;
  size: string;
  fileData?: string;
  departmentId?: string;
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
  archived?: boolean;
  archivedAt?: string;
  archivedBy?: string;
}

export interface Vacancy {
  id: string;
  title: string;
  category?: 'Vacancies' | 'Shortlisting';
  departmentId: string;
  departmentIds?: string[];
  deadline: string;
  type?: string;
  referenceNo?: string;
  description?: string;
  requirements?: string[];
  positionsCount?: number;
  fileData?: string;
  fileSize?: string;
  viewsCount?: number;
  downloadsCount?: number;
  datePosted?: string;
  archived?: boolean;
  archivedAt?: string;
  archivedBy?: string;
  deleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
}

export interface GovernorMessage {
  id: string;
  name: string;
  title: string;
  message: string;
  imageUrl: string;
}

export interface EmergencyAlert {
  enabled: boolean;
  title: string;
  message: string;
  type: 'danger' | 'warning' | 'info';
  linkUrl?: string;
  linkText?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  userEmail: string;
  action: 'CREATE' | 'UPDATE' | 'SOFT_DELETE' | 'RESTORE' | 'HARD_DELETE' | 'SESSION_SWITCH' | 'GLOBAL_SETTINGS_UPDATE' | 'PERMISSIONS_UPDATE';
  module: 'Departments' | 'News' | 'Events' | 'Documents' | 'Vacancies' | 'Leadership' | 'Tourism' | 'Users' | 'Emergency Alert' | 'Hero Slideshow' | 'County Branding' | 'Governor Statement' | 'System';
  details: string;
  departmentId?: string;
  ipAddress?: string;
}

