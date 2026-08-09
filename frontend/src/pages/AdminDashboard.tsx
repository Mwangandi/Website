import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Settings, 
  Users, 
  FileText, 
  Calendar, 
  Building, 
  Plus, 
  Trash2, 
  Edit2, 
  X, 
  UserCheck, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Image, 
  Upload, 
  BadgeCheck, 
  Shield, 
  Compass, 
  Briefcase, 
  Clock, 
  Eye, 
  Download, 
  Building2,
  RotateCcw,
  Lock,
  ShieldCheck,
  Search,
  Filter,
  Activity,
  LogOut,
  Camera,
  Archive,
  Link as LinkIcon,
  User,
  Menu
} from 'lucide-react';
import { 
  Department, 
  NewsItem, 
  EventItem, 
  Document, 
  GovernorMessage, 
  EmergencyAlert, 
  Official, 
  HeroContent, 
  CountyBranding, 
  TouristSite, 
  Vacancy 
} from '../types';
import { UserSessionBar } from '../components/UserSessionBar';
import { UsersManager } from '../components/UsersManager';
import { AuditLogsManager } from '../components/AuditLogsManager';
import { StaffOtpLogin } from '../components/StaffOtpLogin';
import { GalleryUploader } from '../components/GalleryUploader';
import { ExecutiveRoleCategoriesManager } from '../components/admin/ExecutiveRoleCategoriesManager';
import { SaveButton } from '../components/SaveButton';
import { useConfirm } from '../context/ConfirmContext';
import { useData } from '../context/DataContext';
import { useAsyncAction } from '../hooks/useAsyncAction';
import { 
  isSuperAdmin, 
  isCommunicationOfficer, 
  canUserAccessDepartment, 
  canUserAccessVacancy,
  canUserAddContent, 
  canUserEditContent, 
  canUserSoftDelete, 
  canUserHardDelete, 
  canUserManageGlobalSettings 
} from '../utils/permissions';

function compressAndReadImage(
  file: File,
  maxWidth = 1600,
  maxHeight = 1000,
  quality = 0.75
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selected file is not an image. Please choose a PNG, JPG, or WEBP image.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file from disk.'));
    reader.onload = (e) => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('The uploaded file is not a valid image format.'));
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }

          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(e.target?.result as string);
            return;
          }

          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedDataUrl);
        } catch (err) {
          resolve(e.target?.result as string);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function AccessRestrictedNotice({ title = 'Global Administration Settings Restricted' }: { title?: string }) {
  return (
    <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-8 text-center space-y-3">
      <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-700 mx-auto border border-amber-200 shadow-2xs">
        <Lock className="w-6 h-6" />
      </div>
      <h3 className="font-bold text-gray-900 text-base">{title}</h3>
      <p className="text-xs text-amber-900 max-w-lg mx-auto leading-relaxed">
        Communication Officers are scoped strictly to managing news, events, public documents, and career vacancies for their assigned county department(s). Global branding, hero slideshows, and emergency banners require <strong>Super Administrator</strong> authority.
      </p>
      <p className="text-[11px] text-gray-500 italic">
        Tip: Use the "Switch Active Session" bar at the top to log in as a Super Admin to modify global settings.
      </p>
    </div>
  );
}

export function AdminDashboard() {
  const { currentUser, setCurrentUser, newsItems, eventItems, vacancies, auditLogs, allSystemUsers, showDebugAuthInfo, setShowDebugAuthInfo } = useData();
  const [isStaffAuthenticated, setIsStaffAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('taita_taveta_staff_authenticated') === 'true';
  });

  const [activeTab, setActiveTab] = useState<
    'users' | 'audit' | 'departments' | 'news' | 'events' | 'documents' | 'vacancies' | 'governor' | 'alert' | 'slideshow' | 'leadership' | 'role-categories' | 'logo' | 'tourism'
  >('users');

  const canManageGlobal = canUserManageGlobalSettings(currentUser);

  // Drawer state & accessibility refs for small screens
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  const openDrawer = useCallback(() => {
    previousActiveElement.current = document.activeElement as HTMLElement | null;
    setIsDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
    if (previousActiveElement.current) previousActiveElement.current.focus();
  }, []);

  // Lock background scroll when drawer is open, add key handlers and basic focus trap
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDrawer();
      }
      if (e.key === 'Tab' && isDrawerOpen && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        ).filter(Boolean);

        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    if (isDrawerOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', onKeyDown);
      // focus the close button inside the drawer after open
      setTimeout(() => {
        const btn = drawerRef.current?.querySelector<HTMLButtonElement>('[data-drawer-close]');
        btn?.focus();
      }, 20);
    } else {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    }

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  // Helper to render the sidebar items; close drawer when `closeOnNavigate` is true
  function renderSidebar(closeOnNavigate: boolean) {
    const wrap = (tabKey: any) => () => {
      setActiveTab(tabKey);
      if (closeOnNavigate) closeDrawer();
    };

    return (
      <>
        <TabButton active={activeTab === 'users'} onClick={wrap('users')} icon={<ShieldCheck className="w-5 h-5 mr-3 text-purple-600" />} label="Users & Role Management" />
        <TabButton active={activeTab === 'audit'} onClick={wrap('audit')} icon={<Activity className="w-5 h-5 mr-3 text-orange-600" />} label="Audit Logs & History" />
        <TabButton active={activeTab === 'vacancies'} onClick={wrap('vacancies')} icon={<Briefcase className="w-5 h-5 mr-3 text-emerald-700" />} label="Careers & Vacancies" />
        <TabButton active={activeTab === 'news'} onClick={wrap('news')} icon={<FileText className="w-5 h-5 mr-3 text-blue-600" />} label="County News" />
        <TabButton active={activeTab === 'events'} onClick={wrap('events')} icon={<Calendar className="w-5 h-5 mr-3 text-indigo-600" />} label="County Events" />
        <TabButton active={activeTab === 'documents'} onClick={wrap('documents')} icon={<FileText className="w-5 h-5 mr-3 text-amber-600" />} label="Official Documents" />
        <TabButton active={activeTab === 'departments'} onClick={wrap('departments')} icon={<Building className="w-5 h-5 mr-3 text-teal-600" />} label="County Departments" />
        <TabButton active={activeTab === 'leadership'} onClick={wrap('leadership')} icon={<Users className="w-5 h-5 mr-3 text-blue-700" />} label="CECMs & CCOs Leadership" />
        <TabButton active={activeTab === 'role-categories'} onClick={wrap('role-categories')} icon={<UserCheck className="w-5 h-5 mr-3 text-indigo-700" />} label="Executive Role Categories" />
        <TabButton active={activeTab === 'tourism'} onClick={wrap('tourism')} icon={<Compass className="w-5 h-5 mr-3 text-emerald-600" />} label="Tourism Destinations" />

        <div className="pt-3 pb-1 border-t border-gray-200 px-3 text-[10px] font-black uppercase tracking-wider text-gray-400">Global County Settings</div>

        <TabButton active={activeTab === 'alert'} onClick={wrap('alert')} icon={<ShieldAlert className="w-5 h-5 mr-3 text-red-600" />} label="Emergency Alerts" />
        <TabButton active={activeTab === 'slideshow'} onClick={wrap('slideshow')} icon={<Image className="w-5 h-5 mr-3 text-green-700" />} label="Hero Slideshow" />
        <TabButton active={activeTab === 'logo'} onClick={wrap('logo')} icon={<Shield className="w-5 h-5 mr-3 text-yellow-600" />} label="Logo & Branding" />
        <TabButton active={activeTab === 'governor'} onClick={wrap('governor')} icon={<UserCheck className="w-5 h-5 mr-3 text-cyan-600" />} label="Governor Statement" />
      </>
    );
  }

  if (!isStaffAuthenticated) {
    return (
      <div className="py-4">
        <StaffOtpLogin
          onAuthenticated={(user) => {
            setCurrentUser(user);
            setIsStaffAuthenticated(true);
            localStorage.setItem('taita_taveta_staff_authenticated', 'true');
          }}
        />
      </div>
    );
  }

  const handleLockSession = () => {
    setIsStaffAuthenticated(false);
    localStorage.removeItem('taita_taveta_staff_authenticated');
  };

  const activeNewsCount = newsItems.filter(n => !n.deleted).length;
  const activeEventsCount = eventItems.filter(e => !e.deleted).length;
  const activeVacanciesCount = vacancies.filter(v => v.status === 'Open').length;

  return (
    <div className="w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 bg-slate-50">
      {/* Authenticated Staff Security Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white text-slate-900 p-3 sm:p-4 rounded-2xl mb-6 shadow-sm border border-gray-200 gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse shrink-0" />
          <span className="font-bold text-slate-500">Staff Portal Session Active:</span>
          <span className="font-extrabold text-emerald-700">{currentUser.name}</span>
          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-md text-[10px] font-black uppercase tracking-wider">
            {currentUser.role}
          </span>
          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[10px] font-bold border border-gray-200">
            2FA OTP Authenticated
          </span>
          <label className="ml-3 inline-flex items-center text-xs bg-slate-50 border border-gray-100 rounded-lg px-2 py-1">
            <input
              type="checkbox"
              checked={showDebugAuthInfo}
              onChange={(e) => setShowDebugAuthInfo(e.target.checked)}
              className="mr-2"
            />
            <span className="text-[11px] font-semibold">Show Debug Auth Info</span>
          </label>
        </div>

        <button
          onClick={handleLockSession}
          className="inline-flex items-center px-3 py-1.5 bg-red-600/90 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all border border-red-500/30 shadow-xs shrink-0"
        >
          <LogOut className="w-3.5 h-3.5 mr-1.5" />
          Lock Portal / Sign Out
        </button>
      </div>

      {/* Quick KPI Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-gray-200 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Published News</span>
            <span className="text-xl sm:text-2xl font-black text-gray-900">{activeNewsCount}</span>
          </div>
          <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-gray-200 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Upcoming Events</span>
            <span className="text-xl sm:text-2xl font-black text-gray-900">{activeEventsCount}</span>
          </div>
          <div className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-gray-200 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Open Careers</span>
            <span className="text-xl sm:text-2xl font-black text-gray-900">{activeVacanciesCount}</span>
          </div>
          <div className="w-9 h-9 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-gray-200 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Audit Log Entries</span>
            <span className="text-xl sm:text-2xl font-black text-gray-900">{auditLogs.length}</span>
          </div>
          <div className="w-9 h-9 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* User Session Bar Switcher */}
      <UserSessionBar />

      <div className="mb-6 border-b border-gray-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 flex items-center">
            <Settings className="w-7 h-7 sm:w-8 sm:h-8 mr-3 text-green-700" />
            County Content & Administration Control Panel
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-gray-500">
            Role-Based Access Control (RBAC) portal for managing department vacancies, news, events, documents, and system officers.
          </p>
        </div>
        {/* Mobile hamburger (visible below md) */}
        <div className="md:hidden flex items-center">
          <button
            aria-controls="admin-drawer"
            aria-expanded={isDrawerOpen}
            onClick={() => (isDrawerOpen ? closeDrawer() : openDrawer())}
            className="inline-flex items-center justify-center p-2 rounded-md bg-white border border-gray-200 shadow-sm text-gray-700 hover:bg-gray-50"
            aria-label={isDrawerOpen ? 'Close admin menu' : 'Open admin menu'}
          >
            {isDrawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Permanent sidebar on md+ screens */}
        <aside className="hidden md:block w-full md:w-56 lg:w-56 2xl:w-60 shrink-0">
          <nav className="flex flex-col space-y-2">{renderSidebar(false)}</nav>
        </aside>

        {/* Off-canvas drawer for small screens */}
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="presentation">
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={closeDrawer} aria-hidden="true" />
            <aside
              id="admin-drawer"
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-hidden={!isDrawerOpen}
              className={`fixed left-0 top-0 bottom-0 w-72 bg-white shadow-xl p-4 overflow-y-auto transition-transform duration-300`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Admin Menu</h3>
                <button data-drawer-close onClick={closeDrawer} aria-label="Close admin menu" className="p-2 rounded-md text-gray-600 hover:bg-gray-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex flex-col space-y-2">{renderSidebar(true)}</nav>
            </aside>
          </div>
        )}

        <main className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6 min-h-[500px]" aria-hidden={isDrawerOpen}>
          {activeTab === 'users' && <UsersManager />}
          {activeTab === 'audit' && <AuditLogsManager />}
          {activeTab === 'departments' && <DepartmentsManager />}
          {activeTab === 'news' && <NewsManager />}
          {activeTab === 'events' && <EventsManager />}
          {activeTab === 'documents' && <DocumentsManager />}
          {activeTab === 'vacancies' && <VacanciesManager />}
          {activeTab === 'leadership' && <LeadershipManager onManageCategories={() => setActiveTab('role-categories')} />}
          {activeTab === 'role-categories' && <ExecutiveRoleCategoriesManager onNavigateToLeadership={() => setActiveTab('leadership')} />}
          {activeTab === 'tourism' && <TourismManager />}


          {/* Global Settings (Super Admin Only) */}
          {activeTab === 'alert' && (canManageGlobal ? <EmergencyAlertManager /> : <AccessRestrictedNotice title="Emergency Alerts Configuration Restricted" />)}
          {activeTab === 'slideshow' && (canManageGlobal ? <SlideshowManager /> : <AccessRestrictedNotice title="Hero Slideshow Configuration Restricted" />)}
          {activeTab === 'logo' && (canManageGlobal ? <CountyLogoManager /> : <AccessRestrictedNotice title="County Logo & Branding Restricted" />)}
          {activeTab === 'governor' && (canManageGlobal ? <GovernorMessageManager /> : <AccessRestrictedNotice title="Governor Statement Restricted" />)}
        </main>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-2.5 py-2 text-xs font-semibold rounded-2xl transition-all min-w-0 ${
        active 
          ? 'bg-green-700 text-white shadow-xs' 
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      {icon}
      <span className="truncate overflow-hidden">{label}</span>
    </button>
  );
}

/* =========================================================================
   DEPARTMENTS & DIRECTORATES MANAGER (Active & Soft Delete + Parent Linking)
   ========================================================================= */
function DepartmentsManager() {
  const { confirm } = useConfirm();
  const { allDepartments, saveDepartment, deleteDepartment, restoreDepartment, hardDeleteDepartment, currentUser } = useData();
  const [subTab, setSubTab] = useState<'departments' | 'directorates'>('departments');
  const [editing, setEditing] = useState<Partial<Department> | null>(null);
  const [viewTab, setViewTab] = useState<'active' | 'trash'>('active');
  const [parentFilter, setParentFilter] = useState<string>('all');

  const activeAll = allDepartments.filter(d => !d.deleted);
  const trashedAll = allDepartments.filter(d => d.deleted);

  // Active Parent Departments (type 'Department' or no parentId)
  const activeParentDepts = activeAll.filter(d => d.type === 'Department' || (!d.type && !d.parentId));
  const trashedParentDepts = trashedAll.filter(d => d.type === 'Department' || (!d.type && !d.parentId));

  // Active Directorates & Sub-Units
  const activeDirectorates = activeAll.filter(d => d.type === 'Directorate' || d.type === 'Unit' || d.parentId);
  const trashedDirectorates = trashedAll.filter(d => d.type === 'Directorate' || d.type === 'Unit' || d.parentId);

  // Filtered lists
  const displayParentDepts = viewTab === 'active' ? activeParentDepts : trashedParentDepts;
  
  const displayDirectorates = viewTab === 'active'
    ? (parentFilter === 'all' ? activeDirectorates : activeDirectorates.filter(d => d.parentId === parentFilter))
    : (parentFilter === 'all' ? trashedDirectorates : trashedDirectorates.filter(d => d.parentId === parentFilter));

  const { loading: departmentSaving, run: runDepartmentSave } = useAsyncAction(async (dept: Department) => {
    saveDepartment(dept);
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing && editing.name) {
      const isDirectorate = subTab === 'directorates' || editing.type === 'Directorate' || !!editing.parentId;
      const departmentToSave = {
        id: editing.id || (isDirectorate ? `dir-${Date.now()}` : `dept-${Date.now()}`),
        name: editing.name,
        description: editing.description || '',
        mandate: editing.mandate || '',
        type: isDirectorate ? 'Directorate' : 'Department',
        parentId: isDirectorate ? editing.parentId : undefined,
        code: editing.code || '',
        headOfUnit: editing.headOfUnit || ''
      } as Department;

      runDepartmentSave(departmentToSave)
        .then(() => setEditing(null))
        .catch(() => {});
    }
  };

  const getParentDeptName = (parentId?: string) => {
    if (!parentId) return 'Unassigned';
    const parent = allDepartments.find(d => d.id === parentId);
    return parent ? parent.name : parentId;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">County Departments & Directorates</h2>
          <p className="text-xs text-gray-500 mt-0.5">Manage executive departments, link sub-directorates, assigned heads, and official mandates.</p>
        </div>

        {canUserAddContent(currentUser) && (
          <button
            onClick={() => {
              if (subTab === 'directorates') {
                setEditing({ type: 'Directorate', parentId: activeParentDepts[0]?.id || '' });
              } else {
                setEditing({ type: 'Department' });
              }
            }}
            className="flex items-center px-4 py-2 bg-green-700 hover:bg-green-800 text-white rounded-xl text-xs font-bold shadow-sm"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            {subTab === 'directorates' ? 'Add New Directorate' : 'Add New Department'}
          </button>
        )}
      </div>

      {/* Main Sub-Tabs (Parent Departments vs Directorates) */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gray-50 p-2 rounded-2xl border border-gray-200">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              setSubTab('departments');
              setEditing(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center ${
              subTab === 'departments' 
                ? 'bg-green-700 text-white shadow-xs' 
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Building className="w-4 h-4 mr-1.5" />
            Parent Departments ({activeParentDepts.length})
          </button>

          <button
            onClick={() => {
              setSubTab('directorates');
              setEditing(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center ${
              subTab === 'directorates' 
                ? 'bg-green-700 text-white shadow-xs' 
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Building2 className="w-4 h-4 mr-1.5 text-teal-600" />
            Directorates & Sub-Units ({activeDirectorates.length})
          </button>
        </div>

        {/* Active vs Trash toggle */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewTab('active')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${viewTab === 'active' ? 'bg-white text-green-800 shadow-xs' : 'text-gray-600'}`}
          >
            Active ({subTab === 'departments' ? activeParentDepts.length : activeDirectorates.length})
          </button>
          <button
            onClick={() => setViewTab('trash')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center ${viewTab === 'trash' ? 'bg-red-50 text-red-700 shadow-xs' : 'text-gray-500'}`}
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            Trash ({subTab === 'departments' ? trashedParentDepts.length : trashedDirectorates.length})
          </button>
        </div>
      </div>

      {/* Filter by parent department if in directorates tab */}
      {subTab === 'directorates' && (
        <div className="flex items-center space-x-3 bg-white p-3 rounded-2xl border border-gray-200">
          <Filter className="w-4 h-4 text-gray-400" />
          <span className="text-xs font-bold text-gray-700">Filter by Parent Department:</span>
          <select
            value={parentFilter}
            onChange={e => setParentFilter(e.target.value)}
            className="border border-gray-300 rounded-xl px-3 py-1.5 text-xs bg-gray-50 font-medium focus:ring-2 focus:ring-green-500 outline-none"
          >
            <option value="all">All Parent Departments ({activeDirectorates.length})</option>
            {activeParentDepts.map(p => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Edit / Add Modal Form */}
      {editing !== null && (
        <form onSubmit={handleSave} className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-4">
          <div className="flex justify-between items-center mb-2 border-b border-gray-200 pb-2">
            <h3 className="font-bold text-gray-900 text-sm flex items-center">
              {editing.id ? <Edit2 className="w-4 h-4 mr-2 text-blue-600" /> : <Plus className="w-4 h-4 mr-2 text-green-600" />}
              {editing.id ? 'Edit' : 'Add'} {subTab === 'directorates' ? 'Directorate / Sub-Unit' : 'Parent Department'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Parent Department Selection for Directorates */}
            {subTab === 'directorates' && (
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-700 mb-1">Parent Department * (Links directorate to parent)</label>
                <select
                  required
                  value={editing.parentId || ''}
                  onChange={e => setEditing({ ...editing, parentId: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white font-bold text-green-800 focus:ring-2 focus:ring-green-500 outline-none"
                >
                  <option value="" disabled>Select Parent Department...</option>
                  {activeParentDepts.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {subTab === 'directorates' ? 'Directorate Name *' : 'Department Name *'}
              </label>
              <input
                required
                value={editing.name || ''}
                onChange={e => setEditing({ ...editing, name: e.target.value })}
                placeholder={subTab === 'directorates' ? 'e.g. Directorate of Revenue Mobilization' : 'e.g. Finance and Economic Planning'}
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white focus:ring-2 focus:ring-green-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Reference Code / Abbreviation</label>
              <input
                value={editing.code || ''}
                onChange={e => setEditing({ ...editing, code: e.target.value })}
                placeholder={subTab === 'directorates' ? 'e.g. DIR-REV' : 'e.g. FINANCE'}
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white focus:ring-2 focus:ring-green-500 outline-none"
              />
            </div>

            {subTab === 'directorates' && (
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-700 mb-1">Head of Directorate / Unit Manager</label>
                <input
                  value={editing.headOfUnit || ''}
                  onChange={e => setEditing({ ...editing, headOfUnit: e.target.value })}
                  placeholder="e.g. Director David Mutiso"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>
            )}

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-700 mb-1">Overview Description *</label>
              <textarea
                required
                value={editing.description || ''}
                onChange={e => setEditing({ ...editing, description: e.target.value })}
                placeholder="Brief summary of responsibilities..."
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white focus:ring-2 focus:ring-green-500 outline-none"
                rows={2}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-700 mb-1">Official Mandate *</label>
              <textarea
                required
                value={editing.mandate || ''}
                onChange={e => setEditing({ ...editing, mandate: e.target.value })}
                placeholder="Key mandate objectives..."
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white focus:ring-2 focus:ring-green-500 outline-none"
                rows={2}
              />
            </div>
          </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-gray-200">
              <button type="button" onClick={() => setEditing(null)} className="px-3.5 py-2 border rounded-xl text-xs font-bold">
                Cancel
              </button>
              <SaveButton loading={departmentSaving} label="Save Directorate" className="px-5 py-2 bg-green-700 text-white rounded-xl text-xs font-bold hover:bg-green-800 transition-colors" disabled={!editing} />
            </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <table className="min-w-full divide-y divide-gray-200 text-xs">
          <thead className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase">
            <tr>
              <th className="px-6 py-3 text-left">Name</th>
              <th className="px-6 py-3 text-left">Parent</th>
              <th className="px-6 py-3 text-left">Head/Lead</th>
              <th className="px-6 py-3 text-left">Mandate / Description</th>
              {viewTab === 'trash' && <th className="px-6 py-3 text-left">Deleted By / Date</th>}
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
              {displayDirectorates.map(dir => {
                const canAccess = canUserAccessDepartment(currentUser, dir.parentId || dir.id);

                return (
                  <tr key={dir.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-bold text-gray-900">
                      <div className="flex items-center space-x-2">
                        <span>{dir.name}</span>
                        {dir.code && (
                          <span className="px-1.5 py-0.5 bg-green-100 text-green-800 text-[9px] font-bold rounded">
                            {dir.code}
                          </span>
                        )}
                      </div>
                      {!canAccess && (
                        <span className="mt-1 inline-block px-1.5 py-0.5 bg-amber-100 text-amber-800 text-[9px] font-bold rounded">
                          Outside Scope
                        </span>
                      )}
                    </td>

                    {/* Parent Department Link */}
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold rounded-lg inline-flex items-center">
                        <Building className="w-3 h-3 mr-1 text-blue-600" />
                        {getParentDeptName(dir.parentId)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-gray-700 font-medium">
                      {dir.headOfUnit ? (
                        <span className="flex items-center text-gray-800">
                          <User className="w-3.5 h-3.5 mr-1 text-gray-400" />
                          {dir.headOfUnit}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">Not specified</span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-gray-600 line-clamp-2 max-w-xs">{dir.mandate || dir.description}</td>

                    {viewTab === 'trash' && (
                      <td className="px-6 py-4 text-gray-500 text-[11px]">
                        <span>{dir.deletedBy || 'System'}</span>
                        <span className="block text-[10px] text-gray-400">{dir.deletedAt}</span>
                      </td>
                    )}

                    <td className="px-6 py-4 text-right">
                      {viewTab === 'active' ? (
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            disabled={!canAccess || !canUserEditContent(currentUser)}
                            onClick={() => setEditing(dir)}
                            className={`p-1.5 rounded-lg font-bold text-xs ${
                              canAccess ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            }`}
                            title={canAccess ? 'Edit Directorate / Re-assign Parent' : 'You do not have access to this department'}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            disabled={!canAccess || !canUserSoftDelete(currentUser)}
                            onClick={async () => {
                              if (await confirm({ title: 'Delete Directorate', message: `Soft delete directorate "${dir.name}"? It will move to the Trash Bin.`, type: 'delete' })) {
                                deleteDepartment(dir.id);
                              }
                            }}
                            className={`p-1.5 rounded-lg font-bold text-xs ${
                              canAccess ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => restoreDepartment(dir.id)}
                            className="px-2.5 py-1 bg-green-50 text-green-800 hover:bg-green-100 rounded-lg font-bold text-[11px] flex items-center"
                          >
                            <RotateCcw className="w-3 h-3 mr-1" /> Restore
                          </button>
                          {isSuperAdmin(currentUser) && (
                            <button
                              onClick={async () => {
                                if (await confirm({ title: 'Permanently Delete Directorate', message: `PERMANENTLY delete directorate "${dir.name}"? This action cannot be undone.`, type: 'delete' })) {
                                  hardDeleteDepartment(dir.id);
                                }
                              }}
                              className="px-2 py-1 bg-red-600 text-white hover:bg-red-700 rounded-lg font-bold text-[11px]"
                            >
                              Hard Delete
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}

              {displayDirectorates.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">
                    {viewTab === 'active' ? 'No directorates found.' : 'Trash bin is empty.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

    function NewsManager() {
      const { confirm } = useConfirm();
      const { allNewsItems, saveNewsItem, deleteNewsItem, restoreNewsItem, hardDeleteNewsItem, departments, currentUser, uploadFile } = useData();
      const [editing, setEditing] = useState<Partial<NewsItem> | null>(null);
      const [viewTab, setViewTab] = useState<'active' | 'trash'>('active');

  const getDeptName = (id?: string) => {
    if (!id) return 'General County';
    const d = departments.find(dept => dept.id === id);
    return d ? d.name : id;
  };

  const handleStartAdd = () => {
    const defaultDept = isCommunicationOfficer(currentUser) && currentUser.departmentIds[0] !== '*' 
      ? currentUser.departmentIds[0] 
      : undefined;

    setEditing({ category: 'General', departmentId: defaultDept, date: new Date().toISOString().split('T')[0] });
  };

  const { loading: newsSaving, run: runNewsSave } = useAsyncAction(async (news: NewsItem) => {
    saveNewsItem(news);
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing && editing.title && editing.summary && editing.category) {
      const newsToSave = {
        id: editing.id || `news-${Date.now()}`,
        title: editing.title,
        summary: editing.summary,
        category: editing.category as any,
        date: editing.date || new Date().toISOString().split('T')[0],
        departmentId: editing.departmentId || undefined,
        mainImage: editing.mainImage,
        gallery: editing.gallery
      } as NewsItem;
      runNewsSave(newsToSave)
        .then(() => setEditing(null))
        .catch(() => {});
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">County Press Releases & News</h2>
          <p className="text-xs text-gray-500 mt-0.5">Publish official news bulletins and press notices for assigned departments.</p>
        </div>

        {canUserAddContent(currentUser) && (
          <button onClick={handleStartAdd} className="flex items-center px-4 py-2 bg-green-700 hover:bg-green-800 text-white rounded-xl text-xs font-bold shadow-sm">
            <Plus className="w-4 h-4 mr-1.5" /> Publish New News
          </button>
        )}
      </div>

      <div className="flex items-center space-x-2 bg-gray-50 p-2 rounded-xl border border-gray-200 w-fit">
        <button
          onClick={() => setViewTab('active')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold ${viewTab === 'active' ? 'bg-white text-green-800 shadow-xs' : 'text-gray-600'}`}
        >
          Active News ({activeItems.length})
        </button>
        <button
          onClick={() => setViewTab('trash')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center ${viewTab === 'trash' ? 'bg-red-50 text-red-700 shadow-xs' : 'text-gray-500'}`}
        >
          <Trash2 className="w-3.5 h-3.5 mr-1" />
          Trash Bin ({trashedItems.length})
        </button>
      </div>

      {editing !== null && (
        <form onSubmit={handleSave} className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-gray-900 text-sm">{editing.id ? 'Edit' : 'Publish'} News Item</h3>
            <button type="button" onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
          </div>
          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Headline Title *</label>
              <input required value={editing.title || ''} onChange={e => setEditing({...editing, title: e.target.value})} className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="block font-bold text-gray-700 mb-1">Article Summary *</label>
              <textarea required value={editing.summary || ''} onChange={e => setEditing({...editing, summary: e.target.value})} className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white outline-none focus:ring-2 focus:ring-green-500" rows={2} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Category *</label>
                <select value={editing.category || 'General'} onChange={e => setEditing({...editing, category: e.target.value as any})} className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white font-semibold outline-none">
                  <option value="General">General</option>
                  <option value="Press Release">Press Release</option>
                  <option value="Notice">Official Notice</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Publication Date *</label>
                <input type="date" required value={editing.date || ''} onChange={e => setEditing({...editing, date: e.target.value})} className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white outline-none" />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Assigned Department</label>
                <select 
                  value={editing.departmentId || ''} 
                  disabled={isCommunicationOfficer(currentUser) && currentUser.departmentIds.length === 1 && currentUser.departmentIds[0] !== '*'}
                  onChange={e => setEditing({...editing, departmentId: e.target.value || undefined})} 
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white font-semibold outline-none"
                >
                  <option value="">General County Administration</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id} disabled={!canUserAccessDepartment(currentUser, d.id)}>
                      {d.name} {!canUserAccessDepartment(currentUser, d.id) ? '(Restricted)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-bold text-gray-700">Main Article Cover Photo</label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <input type="file" accept="image/*" onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    uploadFile(file)
                      .then(url => setEditing({...editing, mainImage: url}))
                      .catch(err => {
                        console.error('News cover image upload failed:', err);
                        compressAndReadImage(file).then(dataUrl => setEditing({...editing, mainImage: dataUrl}));
                      });
                  }
                }} className="flex-1 border border-gray-300 rounded-xl px-3 py-1.5 text-xs bg-white" />
                {editing.mainImage && (
                  <div className="relative">
                    <img src={editing.mainImage} alt="Cover" className="h-16 w-28 object-cover rounded-xl shadow-xs border" />
                    <button
                      type="button"
                      onClick={() => setEditing({...editing, mainImage: ''})}
                      className="absolute -top-2 -right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700 shadow-xs"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <GalleryUploader
              gallery={editing.gallery || []}
              onChange={g => setEditing({...editing, gallery: g})}
              uploadFile={uploadFile}
              compressAndReadImage={compressAndReadImage}
              label="Article Photo Gallery Pictures"
            />

            <div className="flex justify-end space-x-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="px-3 py-1.5 border rounded-xl font-bold">Cancel</button>
              <SaveButton loading={newsSaving} label="Save News Article" className="px-4 py-1.5 bg-green-700 text-white rounded-xl" />
            </div>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <table className="min-w-full divide-y divide-gray-200 text-xs">
          <thead className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase">
            <tr>
              <th className="px-6 py-3 text-left">News Headline</th>
              <th className="px-6 py-3 text-left">Department Scope</th>
              <th className="px-6 py-3 text-left">Category & Date</th>
              {viewTab === 'trash' && <th className="px-6 py-3 text-left">Deleted By / Date</th>}
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {(viewTab === 'active' ? activeItems : trashedItems).map(item => {
              const canAccess = canUserAccessDepartment(currentUser, item.departmentId);

              return (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-bold text-gray-900 max-w-xs truncate">{item.title}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${canAccess ? 'bg-blue-50 text-blue-800 border-blue-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                      {getDeptName(item.departmentId)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    <span className="font-semibold block">{item.category}</span>
                    <span className="text-[10px] text-gray-400">{item.date}</span>
                  </td>

                  {viewTab === 'trash' && (
                    <td className="px-6 py-4 text-gray-500 text-[11px]">
                      <span>{item.deletedBy || 'System'}</span>
                      <span className="block text-[10px] text-gray-400">{item.deletedAt}</span>
                    </td>
                  )}

                  <td className="px-6 py-4 text-right">
                    {viewTab === 'active' ? (
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          disabled={!canAccess || !canUserEditContent(currentUser)}
                          onClick={() => setEditing(item)}
                          className={`p-1.5 rounded-lg font-bold text-xs ${
                            canAccess ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          disabled={!canAccess || !canUserSoftDelete(currentUser)}
                          onClick={async () => {
                            if (await confirm({ title: 'Delete News Story', message: `Soft delete news story "${item.title}"? It will move to the Trash Bin.`, type: 'delete' })) {
                              deleteNewsItem(item.id);
                            }
                          }}
                          className={`p-1.5 rounded-lg font-bold text-xs ${
                            canAccess ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end space-x-2">
                        <button onClick={() => restoreNewsItem(item.id)} className="px-2.5 py-1 bg-green-50 text-green-800 hover:bg-green-100 rounded-lg font-bold text-[11px] flex items-center">
                          <RotateCcw className="w-3 h-3 mr-1" /> Restore
                        </button>
                        {isSuperAdmin(currentUser) && (
                          <button onClick={async () => { if (await confirm({ title: 'Permanently Delete News Story', message: `PERMANENTLY delete news story "${item.title}"? This action cannot be undone.`, type: 'delete' })) hardDeleteNewsItem(item.id); }} className="px-2 py-1 bg-red-600 text-white hover:bg-red-700 rounded-lg font-bold text-[11px]">
                            Hard Delete
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}

            {(viewTab === 'active' ? activeItems : trashedItems).length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-gray-400">
                  {viewTab === 'active' ? 'No news articles posted.' : 'Trash bin is empty.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* =========================================================================
   EVENTS MANAGER (Active & Soft Delete Trash Bin + Department Scoped)
   ========================================================================= */
function EventsManager() {
  const { confirm } = useConfirm();
  const { allEventItems, saveEventItem, deleteEventItem, restoreEventItem, hardDeleteEventItem, departments, currentUser, uploadFile } = useData();
  const [editing, setEditing] = useState<Partial<EventItem> | null>(null);
  const [viewTab, setViewTab] = useState<'active' | 'trash'>('active');

  const activeItems = allEventItems.filter(e => !e.deleted);
  const trashedItems = allEventItems.filter(e => e.deleted);

  const getDeptName = (id?: string) => {
    if (!id) return 'Countywide Event';
    const d = departments.find(dept => dept.id === id);
    return d ? d.name : id;
  };

  const handleStartAdd = () => {
    const defaultDept = isCommunicationOfficer(currentUser) && currentUser.departmentIds[0] !== '*' 
      ? currentUser.departmentIds[0] 
      : undefined;

    setEditing({ departmentId: defaultDept, date: new Date().toISOString().split('T')[0] });
  };

  const { loading: eventSaving, run: runEventSave } = useAsyncAction(async (eventItem: EventItem) => {
    saveEventItem(eventItem);
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing && editing.title && editing.location && editing.date) {
      const eventToSave = {
        id: editing.id || `event-${Date.now()}`,
        title: editing.title,
        location: editing.location,
        date: editing.date,
        departmentId: editing.departmentId || undefined,
        mainImage: editing.mainImage,
        gallery: editing.gallery
      } as EventItem;
      runEventSave(eventToSave)
        .then(() => setEditing(null))
        .catch(() => {});
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">County Events & Assemblies</h2>
          <p className="text-xs text-gray-500 mt-0.5">Publish upcoming townhalls, public participation forums, and summits.</p>
        </div>

        {canUserAddContent(currentUser) && (
          <button onClick={handleStartAdd} className="flex items-center px-4 py-2 bg-green-700 hover:bg-green-800 text-white rounded-xl text-xs font-bold shadow-sm">
            <Plus className="w-4 h-4 mr-1.5" /> Publish New Event
          </button>
        )}
      </div>

      <div className="flex items-center space-x-2 bg-gray-50 p-2 rounded-xl border border-gray-200 w-fit">
        <button onClick={() => setViewTab('active')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${viewTab === 'active' ? 'bg-white text-green-800 shadow-xs' : 'text-gray-600'}`}>
          Active Events ({activeItems.length})
        </button>
        <button onClick={() => setViewTab('trash')} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center ${viewTab === 'trash' ? 'bg-red-50 text-red-700 shadow-xs' : 'text-gray-500'}`}>
          <Trash2 className="w-3.5 h-3.5 mr-1" /> Trash Bin ({trashedItems.length})
        </button>
      </div>

      {editing !== null && (
        <form onSubmit={handleSave} className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-4 text-xs">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-gray-900 text-sm">{editing.id ? 'Edit' : 'Create'} Event</h3>
            <button type="button" onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Event Title *</label>
              <input required value={editing.title || ''} onChange={e => setEditing({...editing, title: e.target.value})} className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white outline-none focus:ring-2 focus:ring-green-500" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Venue Location *</label>
                <input required value={editing.location || ''} onChange={e => setEditing({...editing, location: e.target.value})} className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white outline-none" placeholder="e.g. Mwatate Sub-County Hall" />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Event Date *</label>
                <input type="date" required value={editing.date || ''} onChange={e => setEditing({...editing, date: e.target.value})} className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white outline-none" />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Assigned Department</label>
                <select value={editing.departmentId || ''} onChange={e => setEditing({...editing, departmentId: e.target.value || undefined})} className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white font-semibold outline-none">
                  <option value="">Countywide / General</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id} disabled={!canUserAccessDepartment(currentUser, d.id)}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-bold text-gray-700">Event Poster / Cover Photo</label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <input type="file" accept="image/*" onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    uploadFile(file)
                      .then(url => setEditing({...editing, mainImage: url}))
                      .catch(err => {
                        console.error('Event cover image upload failed:', err);
                        compressAndReadImage(file).then(dataUrl => setEditing({...editing, mainImage: dataUrl}));
                      });
                  }
                }} className="flex-1 border border-gray-300 rounded-xl px-3 py-1.5 text-xs bg-white" />
                {editing.mainImage && (
                  <div className="relative">
                    <img src={editing.mainImage} alt="Cover" className="h-16 w-28 object-cover rounded-xl shadow-xs border" />
                    <button
                      type="button"
                      onClick={() => setEditing({...editing, mainImage: ''})}
                      className="absolute -top-2 -right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700 shadow-xs"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <GalleryUploader
              gallery={editing.gallery || []}
              onChange={g => setEditing({...editing, gallery: g})}
              uploadFile={uploadFile}
              compressAndReadImage={compressAndReadImage}
              label="Event Photo Gallery Pictures"
            />

            <div className="flex justify-end space-x-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="px-3 py-1.5 border rounded-xl font-bold">Cancel</button>
              <SaveButton loading={eventSaving} label="Save Event" className="px-4 py-1.5 bg-green-700 text-white rounded-xl" />
            </div>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <table className="min-w-full divide-y divide-gray-200 text-xs">
          <thead className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase">
            <tr>
              <th className="px-6 py-3 text-left">Event Title</th>
              <th className="px-6 py-3 text-left">Venue Location</th>
              <th className="px-6 py-3 text-left">Department & Date</th>
              {viewTab === 'trash' && <th className="px-6 py-3 text-left">Deleted By / Date</th>}
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {(viewTab === 'active' ? activeItems : trashedItems).map(item => {
              const canAccess = canUserAccessDepartment(currentUser, item.departmentId);

              return (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-bold text-gray-900 max-w-xs truncate">{item.title}</td>
                  <td className="px-6 py-4 text-gray-600">{item.location}</td>
                  <td className="px-6 py-4">
                    <span className="font-semibold block">{getDeptName(item.departmentId)}</span>
                    <span className="text-[10px] text-gray-400">{item.date}</span>
                  </td>

                  {viewTab === 'trash' && (
                    <td className="px-6 py-4 text-gray-500 text-[11px]">
                      <span>{item.deletedBy || 'System'}</span>
                      <span className="block text-[10px] text-gray-400">{item.deletedAt}</span>
                    </td>
                  )}

                  <td className="px-6 py-4 text-right">
                    {viewTab === 'active' ? (
                      <div className="flex items-center justify-end space-x-2">
                        <button disabled={!canAccess} onClick={() => setEditing(item)} className={`p-1.5 rounded-lg font-bold text-xs ${canAccess ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button disabled={!canAccess} onClick={async () => { if (await confirm({ title: 'Delete Event', message: `Soft delete event "${item.title}"? It will move to the Trash Bin.`, type: 'delete' })) deleteEventItem(item.id); }} className={`p-1.5 rounded-lg font-bold text-xs ${canAccess ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end space-x-2">
                        <button onClick={() => restoreEventItem(item.id)} className="px-2.5 py-1 bg-green-50 text-green-800 rounded-lg font-bold text-[11px] flex items-center">
                          <RotateCcw className="w-3 h-3 mr-1" /> Restore
                        </button>
                        {isSuperAdmin(currentUser) && (
                          <button onClick={async () => { if (await confirm({ title: 'Permanently Delete Event', message: `PERMANENTLY delete event "${item.title}"? This action cannot be undone.`, type: 'delete' })) hardDeleteEventItem(item.id); }} className="px-2 py-1 bg-red-600 text-white rounded-lg font-bold text-[11px]">
                            Hard Delete
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}

            {(viewTab === 'active' ? activeItems : trashedItems).length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-gray-400">
                  {viewTab === 'active' ? 'No events scheduled.' : 'Trash bin is empty.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* =========================================================================
   DOCUMENTS MANAGER (Active & Soft Delete Trash Bin + Department Scoped)
   ========================================================================= */
function DocumentsManager() {
  const { confirm } = useConfirm();
  const { allDocuments, saveDocument, deleteDocument, archiveDocument, unarchiveDocument, restoreDocument, hardDeleteDocument, departments, currentUser, uploadFile } = useData();
  const [editing, setEditing] = useState<Partial<Document> | null>(null);
  const [viewTab, setViewTab] = useState<'active' | 'archived' | 'trash'>('active');

  const activeItems = allDocuments.filter(d => !d.deleted && !d.archived);
  const archivedItems = allDocuments.filter(d => !d.deleted && d.archived);
  const trashedItems = allDocuments.filter(d => d.deleted);

  const getDeptName = (id?: string) => {
    if (!id) return 'General County';
    const d = departments.find(dept => dept.id === id);
    return d ? d.name : id;
  };

  const { loading: documentSaving, run: runDocumentSave } = useAsyncAction(async (doc: Document) => {
    saveDocument(doc);
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing && editing.title && editing.type && editing.size) {
      const docToSave = {
        id: editing.id || `doc-${Date.now()}`,
        title: editing.title,
        type: editing.type as any,
        size: editing.size,
        datePosted: editing.datePosted || new Date().toISOString().split('T')[0],
        departmentId: editing.departmentId || undefined,
        fileData: editing.fileData,
        archived: editing.archived || false
      } as Document;
      runDocumentSave(docToSave)
        .then(() => setEditing(null))
        .catch(() => {});
    }
  };

  const currentList = viewTab === 'active' ? activeItems : viewTab === 'archived' ? archivedItems : trashedItems;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Official Publications & Documents</h2>
          <p className="text-xs text-gray-500 mt-0.5">Upload policy bills, gazettes, budgets, and public reports.</p>
        </div>

        {canUserAddContent(currentUser) && (
          <button onClick={() => setEditing({ type: 'Policy', size: '1.5 MB', datePosted: new Date().toISOString().split('T')[0] })} className="flex items-center px-4 py-2 bg-green-700 hover:bg-green-800 text-white rounded-xl text-xs font-bold shadow-sm">
            <Plus className="w-4 h-4 mr-1.5" /> Upload Document
          </button>
        )}
      </div>

      <div className="flex items-center space-x-2 bg-gray-50 p-2 rounded-xl border border-gray-200 w-fit">
        <button onClick={() => setViewTab('active')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${viewTab === 'active' ? 'bg-white text-green-800 shadow-xs' : 'text-gray-600'}`}>
          Active Documents ({activeItems.length})
        </button>
        <button onClick={() => setViewTab('archived')} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center ${viewTab === 'archived' ? 'bg-amber-100 text-amber-900 shadow-xs' : 'text-gray-600'}`}>
          <Archive className="w-3.5 h-3.5 mr-1" /> Archived ({archivedItems.length})
        </button>
        <button onClick={() => setViewTab('trash')} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center ${viewTab === 'trash' ? 'bg-red-50 text-red-700 shadow-xs' : 'text-gray-500'}`}>
          <Trash2 className="w-3.5 h-3.5 mr-1" /> Trash Bin ({trashedItems.length})
        </button>
      </div>

      {editing !== null && (
        <form onSubmit={handleSave} className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-4 text-xs">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-gray-900 text-sm">{editing.id ? 'Edit' : 'Upload'} Document</h3>
            <button type="button" onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Document Title *</label>
              <input required value={editing.title || ''} onChange={e => setEditing({...editing, title: e.target.value})} className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white outline-none focus:ring-2 focus:ring-green-500" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Classification Type *</label>
                <select value={editing.type || 'Policy'} onChange={e => setEditing({...editing, type: e.target.value as any})} className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white font-semibold outline-none">
                  <option value="Policy">Policy Document</option>
                  <option value="Budget">County Budget & Financial</option>
                  <option value="Tender">Tender & Procurement</option>
                  <option value="Report">Report & Audit</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Assigned Department</label>
                <select value={editing.departmentId || ''} onChange={e => setEditing({...editing, departmentId: e.target.value || undefined})} className="w-full border border-gray-300 rounded-xl px-3 py-2 bg-white font-semibold outline-none">
                  <option value="">General County Administration</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id} disabled={!canUserAccessDepartment(currentUser, d.id)}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">File Upload (PDF / DOC)</label>
                <input type="file" accept=".pdf,.doc,.docx" onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const sizeMB = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
                    uploadFile(file)
                      .then(url => setEditing(prev => ({ ...(prev || {}), fileData: url, size: sizeMB })))
                      .catch(err => {
                        console.error('Document upload failed:', err);
                        const reader = new FileReader();
                        reader.onloadend = () => setEditing(prev => ({ ...(prev || {}), fileData: reader.result as string, size: sizeMB }));
                        reader.readAsDataURL(file);
                      });
                  }
                }} className="w-full border border-gray-300 rounded-xl px-3 py-1.5 text-xs bg-white" />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="px-3 py-1.5 border rounded-xl font-bold">Cancel</button>
              <SaveButton loading={documentSaving} label="Save Document" className="px-4 py-1.5 bg-green-700 text-white rounded-xl" />
            </div>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <table className="min-w-full divide-y divide-gray-200 text-xs">
          <thead className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase">
            <tr>
              <th className="px-6 py-3 text-left">Document Title</th>
              <th className="px-6 py-3 text-left">Classification</th>
              <th className="px-6 py-3 text-left">Department</th>
              {viewTab === 'archived' && <th className="px-6 py-3 text-left">Archived By / Date</th>}
              {viewTab === 'trash' && <th className="px-6 py-3 text-left">Deleted By / Date</th>}
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {currentList.map(item => {
              const canAccess = canUserAccessDepartment(currentUser, item.departmentId);

              return (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-bold text-gray-900 max-w-xs truncate">{item.title}</td>
                  <td className="px-6 py-4 font-medium text-gray-600">{item.type} ({item.size})</td>
                  <td className="px-6 py-4 font-semibold text-emerald-800">{getDeptName(item.departmentId)}</td>

                  {viewTab === 'archived' && (
                    <td className="px-6 py-4 text-gray-500 text-[11px]">
                      <span>{item.archivedBy || 'System'}</span>
                      <span className="block text-[10px] text-gray-400">{item.archivedAt ? new Date(item.archivedAt).toLocaleDateString() : ''}</span>
                    </td>
                  )}

                  {viewTab === 'trash' && (
                    <td className="px-6 py-4 text-gray-500 text-[11px]">
                      <span>{item.deletedBy || 'System'}</span>
                      <span className="block text-[10px] text-gray-400">{item.deletedAt ? new Date(item.deletedAt).toLocaleDateString() : ''}</span>
                    </td>
                  )}

                  <td className="px-6 py-4 text-right">
                    {viewTab === 'active' ? (
                      <div className="flex items-center justify-end space-x-2">
                        <button disabled={!canAccess} onClick={() => setEditing(item)} title="Edit Document" className={`p-1.5 rounded-lg font-bold text-xs ${canAccess ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button disabled={!canAccess} onClick={async () => { if (await confirm({ title: 'Archive Document', message: `Archive document "${item.title}"? It will move to the Archived tab.`, type: 'archive' })) archiveDocument(item.id); }} title="Archive Document" className={`p-1.5 rounded-lg font-bold text-xs ${canAccess ? 'bg-amber-50 text-amber-700 hover:bg-amber-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                        <button disabled={!canAccess} onClick={async () => { if (await confirm({ title: 'Delete Document', message: `Soft delete document "${item.title}"? It will move to the Trash Bin.`, type: 'delete' })) deleteDocument(item.id); }} title="Soft Delete Document" className={`p-1.5 rounded-lg font-bold text-xs ${canAccess ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : viewTab === 'archived' ? (
                      <div className="flex items-center justify-end space-x-2">
                        <button disabled={!canAccess} onClick={() => unarchiveDocument(item.id)} title="Unarchive / Set Active" className="px-2.5 py-1 bg-green-50 text-green-800 rounded-lg font-bold text-[11px] flex items-center hover:bg-green-100">
                          <RotateCcw className="w-3 h-3 mr-1" /> Unarchive
                        </button>
                        <button disabled={!canAccess} onClick={async () => { if (await confirm({ title: 'Delete Document', message: `Soft delete document "${item.title}"? It will move to the Trash Bin.`, type: 'delete' })) deleteDocument(item.id); }} title="Soft Delete Document" className={`p-1.5 rounded-lg font-bold text-xs ${canAccess ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end space-x-2">
                        <button onClick={() => restoreDocument(item.id)} className="px-2.5 py-1 bg-green-50 text-green-800 rounded-lg font-bold text-[11px] flex items-center">
                          <RotateCcw className="w-3 h-3 mr-1" /> Restore
                        </button>
                        {isSuperAdmin(currentUser) && (
                          <button onClick={async () => { if (await confirm({ title: 'Permanently Delete Document', message: `PERMANENTLY delete document "${item.title}"? This action cannot be undone.`, type: 'delete' })) hardDeleteDocument(item.id); }} className="px-2 py-1 bg-red-600 text-white rounded-lg font-bold text-[11px]">
                            Hard Delete
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}

            {currentList.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-400">
                  {viewTab === 'active' ? 'No active documents published.' : viewTab === 'archived' ? 'No archived documents.' : 'Trash bin is empty.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* =========================================================================
   VACANCIES MANAGER (Active & Soft Delete Trash Bin + Department Scoped)
   ========================================================================= */
function VacanciesManager() {
  const { confirm } = useConfirm();
  const { allVacancies, saveVacancy, deleteVacancy, archiveVacancy, unarchiveVacancy, restoreVacancy, hardDeleteVacancy, departments, currentUser, uploadFile } = useData();
  const [editingVacancy, setEditingVacancy] = useState<Vacancy | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [viewTab, setViewTab] = useState<'active' | 'archived' | 'trash'>('active');

  const activeVacancies = allVacancies.filter(v => !v.deleted && !v.archived);
  const archivedVacancies = allVacancies.filter(v => !v.deleted && v.archived);
  const trashedVacancies = allVacancies.filter(v => v.deleted);

  const initialDeptId = isCommunicationOfficer(currentUser) && currentUser.departmentIds[0] !== '*' ? currentUser.departmentIds[0] : (departments[0]?.id || '');

  const emptyVacancy: Vacancy = {
    id: `vac-${Date.now()}`,
    title: '',
    category: 'Vacancies',
    departmentId: initialDeptId,
    departmentIds: [initialDeptId],
    deadline: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    description: '',
    requirements: [],
    positionsCount: 1,
    fileData: '',
    fileSize: '1.2 MB',
    viewsCount: 0,
    downloadsCount: 0,
    datePosted: new Date().toISOString().split('T')[0],
    archived: false
  };

  const handleCreateNew = () => {
    setEditingVacancy(emptyVacancy);
    setIsCreating(true);
  };

  const handleEdit = (vac: Vacancy) => {
    const deptIds = vac.departmentIds && vac.departmentIds.length > 0 ? vac.departmentIds : [vac.departmentId];
    setEditingVacancy({ ...vac, departmentIds: deptIds });
    setIsCreating(false);
  };

  const { loading: vacancySaving, run: runVacancySave } = useAsyncAction(async (vacancy: Vacancy) => {
    saveVacancy(vacancy);
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVacancy) return;
    const deptIds = editingVacancy.departmentIds && editingVacancy.departmentIds.length > 0 ? editingVacancy.departmentIds : [editingVacancy.departmentId];
    const updated = {
      ...editingVacancy,
      departmentIds: deptIds,
      departmentId: deptIds[0] || ''
    } as Vacancy;
    runVacancySave(updated)
      .then(() => {
        setEditingVacancy(null);
        setIsCreating(false);
      })
      .catch(() => {});
  };

  const currentList = viewTab === 'active' ? activeVacancies : viewTab === 'archived' ? archivedVacancies : trashedVacancies;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Careers & Public Job Vacancies</h2>
          <p className="text-xs text-gray-500 mt-0.5">Publish job postings, multi-department tagging, archiving, application deadlines, and PDF announcements.</p>
        </div>

        {canUserAddContent(currentUser) && (
          <button onClick={handleCreateNew} className="flex items-center px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-sm">
            <Plus className="w-4 h-4 mr-1.5" /> Post New Vacancy
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 bg-gray-50 p-2 rounded-xl border border-gray-200 w-fit">
        <button onClick={() => setViewTab('active')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${viewTab === 'active' ? 'bg-white text-emerald-800 shadow-xs' : 'text-gray-600'}`}>
          Active Vacancies ({activeVacancies.length})
        </button>
        <button onClick={() => setViewTab('archived')} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center ${viewTab === 'archived' ? 'bg-amber-100 text-amber-900 shadow-xs' : 'text-gray-600'}`}>
          <Archive className="w-3.5 h-3.5 mr-1" /> Archived ({archivedVacancies.length})
        </button>
        <button onClick={() => setViewTab('trash')} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center ${viewTab === 'trash' ? 'bg-red-50 text-red-700 shadow-xs' : 'text-gray-500'}`}>
          <Trash2 className="w-3.5 h-3.5 mr-1" /> Trash Bin ({trashedVacancies.length})
        </button>
      </div>

      {editingVacancy && (
        <form onSubmit={handleSave} className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-4 text-xs">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-gray-900 text-sm">{isCreating ? 'Post New Vacancy' : 'Edit Vacancy'}</h3>
            <button type="button" onClick={() => setEditingVacancy(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Vacancy Title *</label>
              <input required value={editingVacancy.title || ''} onChange={e => setEditingVacancy({...editingVacancy, title: e.target.value})} className="w-full border rounded-xl px-3 py-2 bg-white outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-gray-900" placeholder="e.g. Senior Medical Officer" />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Tagged Department(s) * (Select one or more)</label>
              <div className="border rounded-xl p-2.5 bg-white max-h-40 overflow-y-auto space-y-1">
                {departments.map(d => {
                  const selectedIds = editingVacancy.departmentIds || [editingVacancy.departmentId];
                  const isChecked = selectedIds.includes(d.id);
                  const canAccess = canUserAccessDepartment(currentUser, d.id);
                  return (
                    <label key={d.id} className={`flex items-center space-x-2 text-xs p-1.5 rounded-lg cursor-pointer ${isChecked ? 'bg-emerald-50 text-emerald-900 font-bold' : 'hover:bg-gray-50'}`}>
                      <input
                        type="checkbox"
                        disabled={!canAccess}
                        checked={isChecked}
                        onChange={(e) => {
                          let nextIds = [...selectedIds];
                          if (e.target.checked) {
                            if (!nextIds.includes(d.id)) nextIds.push(d.id);
                          } else {
                            nextIds = nextIds.filter(id => id !== d.id);
                          }
                          if (nextIds.length === 0) nextIds = [d.id];
                          setEditingVacancy({
                            ...editingVacancy,
                            departmentIds: nextIds,
                            departmentId: nextIds[0] || ''
                          });
                        }}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>{d.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Category *</label>
              <select
                value={editingVacancy.category || 'Vacancies'}
                onChange={e => setEditingVacancy({...editingVacancy, category: e.target.value as 'Vacancies' | 'Shortlisting'})}
                className="w-full border rounded-xl px-3 py-2 bg-white outline-none font-bold text-gray-800 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Vacancies">Vacancies (Job Postings)</option>
                <option value="Shortlisting">Shortlisting (Interviews / Results)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Application Deadline Date *</label>
              <input type="date" required value={editingVacancy.deadline || ''} onChange={e => setEditingVacancy({...editingVacancy, deadline: e.target.value})} className="w-full border rounded-xl px-3 py-2 bg-white outline-none font-bold text-emerald-800" />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Number of Positions</label>
              <input type="number" min={1} value={editingVacancy.positionsCount || 1} onChange={e => setEditingVacancy({...editingVacancy, positionsCount: parseInt(e.target.value) || 1})} className="w-full border rounded-xl px-3 py-2 bg-white font-bold outline-none" />
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Vacancy Description Overview</label>
            <textarea rows={3} value={editingVacancy.description || ''} onChange={e => setEditingVacancy({...editingVacancy, description: e.target.value})} className="w-full border rounded-xl p-2.5 bg-white outline-none" placeholder="Key summary of the role, qualifications, duties..." />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">PDF Advertisement File Upload</label>
            <input type="file" accept=".pdf" onChange={e => {
              const file = e.target.files?.[0];
              if (file) {
                const sizeMB = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
                uploadFile(file).then(url => setEditingVacancy({...editingVacancy, fileData: url, fileSize: sizeMB})).catch(err => {
                  console.error('Vacancy PDF upload failed:', err);
                  const reader = new FileReader();
                  reader.onloadend = () => setEditingVacancy({...editingVacancy, fileData: reader.result as string, fileSize: sizeMB});
                  reader.readAsDataURL(file);
                });
              }
            }} className="w-full border rounded-xl px-3 py-1.5 text-xs bg-white" />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button type="button" onClick={() => setEditingVacancy(null)} className="px-3 py-1.5 border rounded-xl font-bold">Cancel</button>
            <SaveButton loading={vacancySaving} label="Save Vacancy" className="px-4 py-1.5 bg-emerald-700 text-white rounded-xl font-bold" disabled={!editingVacancy} />
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <table className="min-w-full divide-y divide-gray-200 text-xs">
          <thead className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase">
            <tr>
              <th className="px-6 py-3 text-left">Vacancy Title</th>
              <th className="px-6 py-3 text-left">Status</th>
              <th className="px-6 py-3 text-left">Category</th>
              <th className="px-6 py-3 text-left">Tagged Department(s)</th>
              <th className="px-6 py-3 text-left">Deadline & Views</th>
              {viewTab === 'archived' && <th className="px-6 py-3 text-left">Archived By / Date</th>}
              {viewTab === 'trash' && <th className="px-6 py-3 text-left">Deleted By / Date</th>}
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {currentList.map(vac => {
              const canAccess = canUserAccessVacancy(currentUser, vac);
              const deptIds = vac.departmentIds && vac.departmentIds.length > 0 ? vac.departmentIds : [vac.departmentId];
              const isExpired = new Date(vac.deadline).getTime() < new Date().getTime();

              return (
                <tr key={vac.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-bold text-gray-900 max-w-xs">
                    <div className="truncate">{vac.title}</div>
                    {vac.positionsCount && vac.positionsCount > 1 && (
                      <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-semibold">{vac.positionsCount} Positions</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {vac.archived ? (
                      <span className="inline-flex items-center px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-extrabold rounded">
                        Archived
                      </span>
                    ) : vac.category === 'Shortlisting' ? (
                      <span className="inline-flex items-center px-2 py-0.5 bg-purple-100 text-purple-900 border border-purple-300 text-[10px] font-extrabold rounded">
                        Shortlisted
                      </span>
                    ) : isExpired ? (
                      <span className="inline-flex items-center px-2 py-0.5 bg-rose-100 text-rose-800 border border-rose-300 text-[10px] font-extrabold rounded">
                        Closed
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-extrabold rounded">
                        Open
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-2.5 py-1 text-[11px] font-bold rounded-md border ${
                      vac.category === 'Shortlisting'
                        ? 'bg-purple-50 text-purple-800 border-purple-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}>
                      {vac.category || 'Vacancies'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {deptIds.map(dId => {
                        const d = departments.find(dept => dept.id === dId);
                        return (
                          <span key={dId} className="inline-block px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] rounded font-semibold">
                            {d?.name || dId}
                          </span>
                        );
                      })}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-gray-800 block">Deadline: {vac.deadline}</span>
                    <span className="text-[10px] text-gray-400">👀 {vac.viewsCount || 0} Views • 📥 {vac.downloadsCount || 0} Downloads</span>
                  </td>

                  {viewTab === 'archived' && (
                    <td className="px-6 py-4 text-gray-500 text-[11px]">
                      <span>{vac.archivedBy || 'System'}</span>
                      <span className="block text-[10px] text-gray-400">{vac.archivedAt ? new Date(vac.archivedAt).toLocaleDateString() : ''}</span>
                    </td>
                  )}

                  {viewTab === 'trash' && (
                    <td className="px-6 py-4 text-gray-500 text-[11px]">
                      <span>{vac.deletedBy || 'System'}</span>
                      <span className="block text-[10px] text-gray-400">{vac.deletedAt ? new Date(vac.deletedAt).toLocaleDateString() : ''}</span>
                    </td>
                  )}

                  <td className="px-6 py-4 text-right">
                    {viewTab === 'active' && (
                      <div className="flex items-center justify-end space-x-2">
                        <button disabled={!canAccess} onClick={() => handleEdit(vac)} title="Edit Vacancy" className={`p-1.5 rounded-lg font-bold text-xs ${canAccess ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button disabled={!canAccess} onClick={async () => { if (await confirm({ title: 'Archive Vacancy', message: `Archive vacancy "${vac.title}"? It will move to the Archived tab.`, type: 'archive' })) archiveVacancy(vac.id); }} title="Archive Vacancy" className={`p-1.5 rounded-lg font-bold text-xs ${canAccess ? 'bg-amber-50 text-amber-700 hover:bg-amber-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                        <button disabled={!canAccess} onClick={async () => { if (await confirm({ title: 'Delete Vacancy', message: `Soft delete vacancy "${vac.title}"? It will move to the Trash Bin.`, type: 'delete' })) deleteVacancy(vac.id); }} title="Soft Delete" className={`p-1.5 rounded-lg font-bold text-xs ${canAccess ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {viewTab === 'archived' && (
                      <div className="flex items-center justify-end space-x-2">
                        <button disabled={!canAccess} onClick={() => handleEdit(vac)} title="Edit Vacancy" className={`p-1.5 rounded-lg font-bold text-xs ${canAccess ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button disabled={!canAccess} onClick={() => unarchiveVacancy(vac.id)} title="Unarchive / Set Active" className="px-2.5 py-1 bg-green-50 text-green-800 rounded-lg font-bold text-[11px] flex items-center hover:bg-green-100">
                          <RotateCcw className="w-3 h-3 mr-1" /> Unarchive
                        </button>
                        <button disabled={!canAccess} onClick={async () => { if (await confirm({ title: 'Delete Vacancy', message: `Soft delete vacancy "${vac.title}"? It will move to the Trash Bin.`, type: 'delete' })) deleteVacancy(vac.id); }} title="Soft Delete" className={`p-1.5 rounded-lg font-bold text-xs ${canAccess ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {viewTab === 'trash' && (
                      <div className="flex items-center justify-end space-x-2">
                        <button onClick={() => restoreVacancy(vac.id)} className="px-2.5 py-1 bg-green-50 text-green-800 rounded-lg font-bold text-[11px] flex items-center hover:bg-green-100">
                          <RotateCcw className="w-3 h-3 mr-1" /> Restore
                        </button>
                        {isSuperAdmin(currentUser) && (
                          <button onClick={async () => { if (await confirm({ title: 'Permanently Delete Vacancy', message: `PERMANENTLY delete vacancy "${vac.title}"? This action cannot be undone.`, type: 'delete' })) hardDeleteVacancy(vac.id); }} className="px-2 py-1 bg-red-600 text-white rounded-lg font-bold text-[11px] hover:bg-red-700">
                            Hard Delete
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}

            {currentList.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-400">
                  {viewTab === 'active' ? 'No active vacancies posted.' : viewTab === 'archived' ? 'No archived vacancies.' : 'Trash bin is empty.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* =========================================================================
   LEADERSHIP MANAGER
   ========================================================================= */
function LeadershipManager({ onManageCategories }: { onManageCategories?: () => void }) {
  const { confirm } = useConfirm();
  const { allOfficials, saveOfficial, deleteOfficial, restoreOfficial, hardDeleteOfficial, departments, currentUser, executiveRoleCategories, uploadFile } = useData();
  const [editing, setEditing] = useState<Partial<Official> | null>(null);
  const [filterType, setFilterType] = useState<string>('All');
  const [viewTab, setViewTab] = useState<'active' | 'trash'>('active');

  const activeOfficials = allOfficials.filter(o => !o.deleted);
  const trashedOfficials = allOfficials.filter(o => o.deleted);

  const filterOptions = ['All', ...executiveRoleCategories.map(c => c.code || c.name)];

  const displayedList = (viewTab === 'active' ? activeOfficials : trashedOfficials).filter(o => {
    if (filterType === 'All') return true;
    return o.type === filterType;
  });

  const { loading: leadershipSaving, run: runLeadershipSave } = useAsyncAction(async (official: Official) => {
    saveOfficial(official);
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing && editing.name && editing.role) {
      runLeadershipSave({
        id: editing.id || `off-${Date.now()}`,
        name: editing.name,
        role: editing.role,
        type: editing.type || 'CECM',
        departmentId: editing.departmentId,
        imagePlaceholder: editing.imagePlaceholder || '',
        profile: editing.profile
      } as Official)
        .then(() => setEditing(null))
        .catch(() => {});
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit. Please choose a smaller image.');
        return;
      }
      uploadFile(file)
        .then(url => callback(url))
        .catch(err => {
          console.error('Leadership image upload failed:', err);
          const reader = new FileReader();
          reader.onloadend = () => {
            if (typeof reader.result === 'string') {
              callback(reader.result);
            }
          };
          reader.readAsDataURL(file);
        });
    }
  };

  const handleDirectImageUploadOnCard = (off: Official, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('File size exceeds 5MB limit. Please choose a smaller image.');
      return;
    }
    uploadFile(file)
      .then(url => {
        saveOfficial({
          ...off,
          imagePlaceholder: url
        });
      })
      .catch(err => {
        console.error('Leadership image upload failed:', err);
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            saveOfficial({
              ...off,
              imagePlaceholder: reader.result
            });
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const handleRemovePhotoOnCard = async (off: Official) => {
    if (await confirm({
      title: 'Remove Profile Picture',
      message: `Are you sure you want to delete the profile picture for ${off.name}? The profile will revert to the default avatar.`,
      type: 'delete'
    })) {
      saveOfficial({
        ...off,
        imagePlaceholder: ''
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">County Executive Leadership Team</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage profiles and profile pictures for Governor, Deputy Governor, County Secretary, County Attorney, CECMs, and Chief Officers.
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          {onManageCategories && (
            <button
              onClick={onManageCategories}
              className="flex items-center px-3 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl text-xs font-bold border border-indigo-200 transition-all"
            >
              <UserCheck className="w-4 h-4 mr-1.5" /> Manage Role Categories
            </button>
          )}

          {canUserAddContent(currentUser) && (
            <button 
              onClick={() => setEditing({ type: executiveRoleCategories[0]?.code || 'CECM', imagePlaceholder: '' })} 
              className="flex items-center px-4 py-2 bg-green-700 hover:bg-green-800 text-white rounded-xl text-xs font-bold shadow-sm"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Add Team Member
            </button>
          )}
        </div>
      </div>

      {/* Tabs and Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Active vs Trash Bin */}
        <div className="flex items-center space-x-2 bg-gray-50 p-1.5 rounded-xl border border-gray-200 w-fit">
          <button onClick={() => setViewTab('active')} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${viewTab === 'active' ? 'bg-white text-green-800 shadow-xs' : 'text-gray-600'}`}>
            Active Team ({activeOfficials.length})
          </button>
          <button onClick={() => setViewTab('trash')} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center transition-all ${viewTab === 'trash' ? 'bg-red-50 text-red-700 shadow-xs' : 'text-gray-500'}`}>
            <Trash2 className="w-3.5 h-3.5 mr-1" /> Trash Bin ({trashedOfficials.length})
          </button>
        </div>

        {/* Role Type Filter */}
        <div className="flex items-center space-x-1 overflow-x-auto pb-1 max-w-full">
          <span className="text-xs font-bold text-gray-500 mr-2 flex items-center shrink-0">
            <Filter className="w-3.5 h-3.5 mr-1" /> Filter:
          </span>
          {filterOptions.map(opt => (
            <button
              key={opt}
              onClick={() => setFilterType(opt)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                filterType === opt 
                  ? 'bg-green-800 text-white shadow-xs' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Form modal or inline form */}
      {editing !== null && (
        <form onSubmit={handleSave} className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-4 text-xs">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-gray-900 text-sm">{editing.id ? 'Edit Leadership Profile' : 'Add Leadership Profile'}</h3>
            <button type="button" onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Official Name *</label>
              <input required value={editing.name || ''} onChange={e => setEditing({...editing, name: e.target.value})} className="w-full border rounded-xl px-3 py-2 bg-white outline-none" placeholder="e.g. H.E. Andrew Mwadime" />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Role Title *</label>
              <input required value={editing.role || ''} onChange={e => setEditing({...editing, role: e.target.value})} className="w-full border rounded-xl px-3 py-2 bg-white outline-none" placeholder="e.g. Governor / CECM - Health" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Leadership Type Category *</label>
              <select 
                value={editing.type || executiveRoleCategories[0]?.code || 'CECM'} 
                onChange={e => setEditing({...editing, type: e.target.value})} 
                className="w-full border rounded-xl px-3 py-2 bg-white outline-none font-bold"
              >
                {executiveRoleCategories.map(cat => (
                  <option key={cat.id} value={cat.code}>
                    {cat.name} ({cat.code})
                  </option>
                ))}
                {executiveRoleCategories.length === 0 && (
                  <>
                    <option value="Governor">Governor</option>
                    <option value="Deputy Governor">Deputy Governor</option>
                    <option value="County Secretary">County Secretary</option>
                    <option value="County Attorney">County Attorney</option>
                    <option value="CECM">CECM (Executive Committee Member)</option>
                    <option value="CCO">CCO (Chief Officer)</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Assigned Department</label>
              <select value={editing.departmentId || ''} onChange={e => setEditing({...editing, departmentId: e.target.value || undefined})} className="w-full border rounded-xl px-3 py-2 bg-white outline-none">
                <option value="">Executive Office / General</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Profile Picture Management Section */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3">
            <label className="block font-bold text-gray-800">Profile Picture Management</label>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Picture Preview */}
              <div className="relative shrink-0">
                {editing.imagePlaceholder && editing.imagePlaceholder.trim() !== '' ? (
                  <div className="relative group">
                    <img src={editing.imagePlaceholder} alt="Preview" className="w-20 h-20 rounded-full object-cover border-2 border-green-600 shadow-sm" />
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, imagePlaceholder: '' })}
                      className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full p-1 hover:bg-red-700 shadow-sm"
                      title="Delete profile picture"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center border-2 border-dashed border-gray-300 text-gray-400">
                    <User className="w-8 h-8" />
                  </div>
                )}
              </div>

              {/* Upload or URL Controls */}
              <div className="flex-1 space-y-2 w-full">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center px-3 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg text-xs font-bold border border-green-200">
                    <Upload className="w-3.5 h-3.5 mr-1.5" /> Upload Photo File
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={e => handleFileUpload(e, url => setEditing({ ...editing, imagePlaceholder: url }))} 
                    />
                  </label>

                  {editing.imagePlaceholder && editing.imagePlaceholder.trim() !== '' && (
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, imagePlaceholder: '' })}
                      className="inline-flex items-center px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg text-xs font-bold border border-red-200"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete Profile Picture
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-gray-500 mb-1">Or paste Image URL:</label>
                  <input
                    type="url"
                    value={editing.imagePlaceholder || ''}
                    onChange={e => setEditing({ ...editing, imagePlaceholder: e.target.value })}
                    className="w-full border rounded-lg px-2.5 py-1.5 text-xs bg-gray-50 outline-none"
                    placeholder="https://example.com/photo.jpg"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Biography / Mandate Profile</label>
            <textarea
              rows={2}
              value={editing.profile || ''}
              onChange={e => setEditing({...editing, profile: e.target.value})}
              className="w-full border rounded-xl px-3 py-2 bg-white outline-none"
              placeholder="Brief summary of duties and portfolio..."
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button type="button" onClick={() => setEditing(null)} className="px-3 py-1.5 border rounded-xl font-bold">Cancel</button>
            <SaveButton loading={leadershipSaving} label="Save Leadership Profile" className="px-4 py-1.5 bg-green-700 text-white rounded-xl font-bold" disabled={!editing} />
          </div>
        </form>
      )}

      {/* Grid of Officials */}
      {displayedList.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 text-gray-500">
          <p className="font-semibold text-sm">No leadership profiles found for filter "{filterType}".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedList.map(off => {
            const canAccess = canUserAccessDepartment(currentUser, off.departmentId);
            const deptName = departments.find(d => d.id === off.departmentId)?.name;
            const hasPhoto = Boolean(off.imagePlaceholder && off.imagePlaceholder.trim() !== '');

            return (
              <div key={off.id} className="bg-white rounded-2xl border border-gray-200 p-4 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="flex items-start space-x-3">
                    {/* Official Image Container */}
                    <div className="relative group shrink-0">
                      {hasPhoto ? (
                        <img 
                          src={off.imagePlaceholder} 
                          alt={off.name} 
                          className="w-14 h-14 rounded-2xl object-cover border-2 border-gray-100 shadow-2xs" 
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400">
                          <User className="w-7 h-7" />
                        </div>
                      )}

                      {/* Hover Overlay Quick Actions for Photo */}
                      {canAccess && viewTab === 'active' && (
                        <div className="absolute inset-0 bg-black/60 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-1 p-1">
                          <label className="p-1 bg-white/90 text-gray-800 rounded-lg hover:bg-white cursor-pointer" title="Upload new photo">
                            <Upload className="w-3.5 h-3.5" />
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={e => handleDirectImageUploadOnCard(off, e)} 
                            />
                          </label>
                          {hasPhoto && (
                            <button 
                              onClick={() => handleRemovePhotoOnCard(off)} 
                              className="p-1 bg-red-600 text-white rounded-lg hover:bg-red-700" 
                              title="Delete profile picture"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-sm text-gray-900 truncate" title={off.name}>{off.name}</h4>
                      <p className="text-xs text-green-800 font-semibold truncate">{off.role}</p>
                      <div className="flex items-center gap-1.5 flex-wrap mt-1">
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-[10px] font-bold rounded">
                          {off.type}
                        </span>
                        {deptName && (
                          <span className="px-2 py-0.5 bg-green-50 text-green-800 text-[10px] font-medium rounded truncate max-w-[150px]">
                            {deptName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {off.profile && (
                    <p className="text-gray-500 text-xs mt-3 line-clamp-2 leading-relaxed bg-gray-50/50 p-2 rounded-xl border border-gray-100">
                      {off.profile}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                  {/* Photo Status indicator */}
                  <div className="text-[11px] text-gray-500 font-medium flex items-center">
                    {hasPhoto ? (
                      <span className="text-green-700 flex items-center"><Camera className="w-3 h-3 mr-1" /> Photo set</span>
                    ) : (
                      <span className="text-amber-600 italic flex items-center"><User className="w-3 h-3 mr-1" /> No photo</span>
                    )}
                  </div>

                  <div className="flex justify-end space-x-1.5">
                    {viewTab === 'active' ? (
                      <>
                        <button disabled={!canAccess} onClick={() => setEditing(off)} className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-bold transition-colors">
                          Edit
                        </button>
                        <button disabled={!canAccess} onClick={async () => { if (await confirm({ title: 'Delete Team Member', message: `Soft delete official "${off.name}"? It will move to the Trash Bin.`, type: 'delete' })) deleteOfficial(off.id); }} className="px-2.5 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg text-xs font-bold transition-colors">
                          Delete
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => restoreOfficial(off.id)} className="px-2.5 py-1 bg-green-50 text-green-800 hover:bg-green-100 rounded-lg text-xs font-bold flex items-center">
                          <RotateCcw className="w-3 h-3 mr-1" /> Restore
                        </button>
                        {isSuperAdmin(currentUser) && (
                          <button onClick={async () => { if (await confirm({ title: 'Permanently Delete Team Member', message: `PERMANENTLY delete "${off.name}"? This action cannot be undone.`, type: 'delete' })) hardDeleteOfficial(off.id); }} className="px-2.5 py-1 bg-red-600 text-white hover:bg-red-700 rounded-lg text-xs font-bold">
                            Hard Delete
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   TOURISM MANAGER
   ========================================================================= */
function TourismManager() {
  const { confirm } = useConfirm();
  const { allTouristSites, saveTouristSite, deleteTouristSite, restoreTouristSite, hardDeleteTouristSite, currentUser, uploadFile } = useData();
  const [editingSite, setEditingSite] = useState<TouristSite | null>(null);
  const [viewTab, setViewTab] = useState<'active' | 'trash'>('active');

  const activeSites = allTouristSites.filter(t => !t.deleted);
  const trashedSites = allTouristSites.filter(t => t.deleted);

  const { loading: tourismSaving, run: runTourismSave } = useAsyncAction(async (site: TouristSite) => {
    saveTouristSite(site);
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSite && editingSite.name && editingSite.description) {
      runTourismSave(editingSite)
        .then(() => setEditingSite(null))
        .catch(() => {});
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Tourism Destinations</h2>
          <p className="text-xs text-gray-500 mt-0.5">Manage Tsavo National Park, Lake Jipe, Vuria Hills, and historical sites.</p>
        </div>

        {canUserAddContent(currentUser) && (
          <button onClick={() => setEditingSite({ id: `site-${Date.now()}`, name: '', description: '', location: 'Taita Taveta County', imageUrl: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=400&q=80' })} className="flex items-center px-4 py-2 bg-green-700 hover:bg-green-800 text-white rounded-xl text-xs font-bold shadow-sm">
            <Plus className="w-4 h-4 mr-1.5" /> Add Tourist Site
          </button>
        )}
      </div>

      <div className="flex items-center space-x-2 bg-gray-50 p-2 rounded-xl border border-gray-200 w-fit">
        <button onClick={() => setViewTab('active')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${viewTab === 'active' ? 'bg-white text-green-800 shadow-xs' : 'text-gray-600'}`}>
          Active Destinations ({activeSites.length})
        </button>
        <button onClick={() => setViewTab('trash')} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center ${viewTab === 'trash' ? 'bg-red-50 text-red-700 shadow-xs' : 'text-gray-500'}`}>
          <Trash2 className="w-3.5 h-3.5 mr-1" /> Trash Bin ({trashedSites.length})
        </button>
      </div>

      {editingSite && (
        <form onSubmit={handleSave} className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-4 text-xs">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-gray-900 text-sm">Edit Destination</h3>
            <button type="button" onClick={() => setEditingSite(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Destination Name *</label>
              <input required value={editingSite.name || ''} onChange={e => setEditingSite({...editingSite, name: e.target.value})} className="w-full border rounded-xl px-3 py-2 bg-white outline-none" />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Location Sub-County</label>
              <input required value={editingSite.location || ''} onChange={e => setEditingSite({...editingSite, location: e.target.value})} className="w-full border rounded-xl px-3 py-2 bg-white outline-none" />
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Description *</label>
            <textarea rows={3} required value={editingSite.description || ''} onChange={e => setEditingSite({...editingSite, description: e.target.value})} className="w-full border rounded-xl p-2.5 bg-white outline-none" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Main Cover Image</label>
              <div className="flex items-center space-x-2">
                <input type="file" accept="image/*" onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    uploadFile(file).then(url => setEditingSite({...editingSite, imageUrl: url})).catch(err => {
                      console.error('Site image upload failed:', err);
                      compressAndReadImage(file).then(dataUrl => setEditingSite({...editingSite, imageUrl: dataUrl}));
                    });
                  }
                }} className="flex-1 border border-gray-300 rounded-xl px-3 py-1.5 text-xs bg-white" />
                {editingSite.imageUrl && (
                  <div className="relative">
                    <img src={editingSite.imageUrl} alt="Cover" className="h-10 w-16 object-cover rounded-xl shadow-xs border" />
                  </div>
                )}
              </div>
            </div>
            <GalleryUploader
              gallery={editingSite.gallery || []}
              onChange={g => setEditingSite({...editingSite, gallery: g})}
              uploadFile={uploadFile}
              compressAndReadImage={compressAndReadImage}
              label="Tourism Gallery Pictures"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button type="button" onClick={() => setEditingSite(null)} className="px-3 py-1.5 border rounded-xl font-bold">Cancel</button>
            <SaveButton loading={tourismSaving} label="Save Destination" className="px-4 py-1.5 bg-green-700 text-white rounded-xl font-bold" disabled={!editingSite} />
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {(viewTab === 'active' ? activeSites : trashedSites).map(site => (
          <div key={site.id} className="bg-white rounded-2xl border border-gray-200 p-4 shadow-2xs flex flex-col justify-between">
            <div className="flex items-start space-x-3">
              <img src={site.imageUrl || 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=400&q=80'} alt={site.name} className="w-20 h-20 rounded-xl object-cover border shrink-0" />
              <div>
                <h4 className="font-bold text-sm text-gray-900">{site.name}</h4>
                <p className="text-xs text-green-800 font-semibold">{site.location}</p>
                <p className="text-xs text-gray-500 line-clamp-2 mt-1">{site.description}</p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100 flex justify-end space-x-2">
              {viewTab === 'active' ? (
                <>
                  <button onClick={() => setEditingSite(site)} className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-bold">Edit</button>
                  <button onClick={async () => { if (await confirm({ title: 'Delete Tourist Destination', message: `Soft delete tourist destination "${site.name}"? It will move to the Trash Bin.`, type: 'delete' })) deleteTouristSite(site.id); }} className="px-2.5 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg text-xs font-bold">Delete</button>
                </>
              ) : (
                <>
                  <button onClick={() => restoreTouristSite(site.id)} className="px-2.5 py-1 bg-green-50 text-green-800 hover:bg-green-100 rounded-lg text-xs font-bold flex items-center">
                    <RotateCcw className="w-3 h-3 mr-1" /> Restore
                  </button>
                  {isSuperAdmin(currentUser) && (
                    <button onClick={async () => { if (await confirm({ title: 'Permanently Delete Destination', message: `PERMANENTLY delete tourist destination "${site.name}"? This action cannot be undone.`, type: 'delete' })) hardDeleteTouristSite(site.id); }} className="px-2.5 py-1 bg-red-600 text-white hover:bg-red-700 rounded-lg text-xs font-bold">Hard Delete</button>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================================
   GLOBAL SETTINGS MANAGERS (EMERGENCY ALERTS, SLIDESHOW, LOGO, GOVERNOR)
   ========================================================================= */
function EmergencyAlertManager() {
  const { emergencyAlert, saveEmergencyAlert, settingsLoaded } = useData();
  const [formData, setFormData] = useState<EmergencyAlert | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (settingsLoaded) {
      setFormData(emergencyAlert || { enabled: false, title: '', message: '', type: 'info' });
    }
  }, [settingsLoaded, emergencyAlert]);

  const { loading: alertSaving, run: runAlertSave } = useAsyncAction(async (updated: EmergencyAlert) => {
    await saveEmergencyAlert(updated);
    try {
      const res = await fetch('/api/settings/emergencyAlert');
      if (res.ok) {
        const json = await res.json();
        setFormData(json.value || updated);
      }
    } catch (err) {
      /* ignore */
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;
    runAlertSave(formData)
      .then(() => {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      })
      .catch(() => {});
  };

  const handleToggle = (enabled: boolean) => {
    if (!formData) return;
    const updated = { ...formData, enabled };
    setFormData(updated);
    runAlertSave(updated)
      .then(() => {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      })
      .catch(() => {});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <ShieldAlert className="w-6 h-6 mr-2 text-red-600" /> Emergency Alert Banner Configuration
          </h2>
          <p className="text-xs text-gray-500 mt-1">Broadcast live safety advisories and emergency public notices across all portal pages.</p>
        </div>

        <div className="flex items-center space-x-3 bg-gray-50 px-4 py-2 rounded-xl border border-gray-200 shrink-0">
          <span className="text-xs font-bold text-gray-700">Banner Status:</span>
          {!formData ? (
            <div className="h-6 w-20 rounded-full bg-gray-200 animate-pulse" />
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleToggle(!formData.enabled)}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  formData.enabled ? 'bg-red-600' : 'bg-gray-300'
                }`}
              >
                <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${formData.enabled ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
              <span className={`text-xs font-black uppercase ${formData.enabled ? 'text-red-600' : 'text-gray-400'}`}>
                {formData.enabled ? 'LIVE ACTIVE' : 'OFF'}
              </span>
            </>
          )}
        </div>
      </div>

      {savedSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center">
          <CheckCircle2 className="w-4 h-4 mr-2 text-green-600" />
          Emergency Alert settings updated successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 bg-gray-50 p-5 rounded-2xl border border-gray-200 text-xs">
        {!formData ? (
          <div className="space-y-3">
            <div className="h-8 bg-gray-200 rounded w-1/3 animate-pulse" />
            <div className="h-24 bg-gray-100 rounded-xl animate-pulse" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Alert Severity Level</label>
                <select
                  value={formData.type || 'info'}
                  onChange={e => setFormData(prev => ({ ...(prev || { enabled: false, title: '', message: '', type: 'info' }), type: e.target.value as any }))}
                  className="w-full border rounded-xl px-3 py-2 bg-white font-bold outline-none"
                >
                  <option value="danger">Danger / Critical (Red)</option>
                  <option value="warning">Warning / Advisory (Amber)</option>
                  <option value="info">Notice / Announcement (Blue)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Banner Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title || ''}
                  onChange={e => setFormData(prev => ({ ...(prev || { enabled: false, title: '', message: '', type: 'info' }), title: e.target.value }))}
                  className="w-full border rounded-xl px-3 py-2 bg-white outline-none"
                  placeholder="e.g. HEAVY RAINFALL ADVISORY"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Alert Message *</label>
              <textarea
                required
                rows={3}
                value={formData.message || ''}
                onChange={e => setFormData(prev => ({ ...(prev || { enabled: false, title: '', message: '', type: 'info' }), message: e.target.value }))}
                className="w-full border rounded-xl p-2.5 bg-white outline-none"
                placeholder="Detailed alert message..."
              />
            </div>

            <div className="flex justify-end pt-2">
              <SaveButton loading={alertSaving} label="Save Alert Configuration" className="px-5 py-2 bg-red-600 text-white rounded-xl shadow-xs hover:bg-red-700" />
            </div>
          </>
        )}
      </form>
    </div>
  );
}

function SlideshowManager() {
  const { heroContent, saveHeroContent, uploadFile, settingsLoaded } = useData();
  const [formData, setFormData] = useState<HeroContent | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (settingsLoaded) {
      setFormData(heroContent || { welcomeTag: '', title: '', titleColor: 'text-white', subtitle: '', slides: [] });
    }
  }, [settingsLoaded, heroContent]);

  const { loading: slideshowSaving, run: runSlideshowSave } = useAsyncAction(async () => {
    await saveHeroContent(formData);
    try {
      const res = await fetch('/api/settings/heroContent');
      if (res.ok) {
        const json = await res.json();
        setFormData(json.value || formData);
      }
    } catch (err) {}
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;
    runSlideshowSave()
      .then(() => {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      })
      .catch(() => {});
  };

  const handleSlideUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadFile(file).then(url => {
        setFormData(prev => ({
          ...(prev || { welcomeTag: '', title: '', titleColor: 'text-white', subtitle: '', slides: [] }),
          slides: [...((prev && prev.slides) || []), url]
        } as any));
      }).catch(err => {
        console.error('Slide upload failed:', err);
        compressAndReadImage(file).then(dataUrl => {
          setFormData(prev => ({
            ...(prev || { welcomeTag: '', title: '', titleColor: 'text-white', subtitle: '', slides: [] }),
            slides: [...((prev && prev.slides) || []), dataUrl]
          } as any));
        });
      });
    }
  };

  const removeSlide = (index: number) => {
    setFormData(prev => ({
      ...prev,
      slides: (prev.slides || []).filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Homepage Hero Slideshow</h2>
          <p className="text-xs text-gray-500 mt-0.5">Customize welcoming headline, tagline, and background image slides.</p>
        </div>
      </div>

      {savedSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center">
          <CheckCircle2 className="w-4 h-4 mr-2 text-green-600" />
          Hero slideshow settings updated successfully!
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 bg-gray-50 p-5 rounded-2xl border border-gray-200 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-gray-700 mb-1">Welcome Tagline</label>
            <input value={formData?.welcomeTag || ''} onChange={e => setFormData(prev => ({ ...(prev || { welcomeTag: '', title: '', titleColor: 'text-white', subtitle: '', slides: [] }), welcomeTag: e.target.value }))} className="w-full border rounded-xl px-3 py-2 bg-white outline-none" />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Main Hero Headline</label>
            <input value={formData?.title || ''} onChange={e => setFormData(prev => ({ ...(prev || { welcomeTag: '', title: '', titleColor: 'text-white', subtitle: '', slides: [] }), title: e.target.value }))} className="w-full border rounded-xl px-3 py-2 bg-white outline-none" />
          </div>
        </div>

        <div>
          <label className="block font-bold text-gray-700 mb-1">Subtitle</label>
          <textarea rows={2} value={formData?.subtitle || ''} onChange={e => setFormData(prev => ({ ...(prev || { welcomeTag: '', title: '', titleColor: 'text-white', subtitle: '', slides: [] }), subtitle: e.target.value }))} className="w-full border rounded-xl p-2.5 bg-white outline-none" />
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-4">
          <div className="flex items-center justify-between">
            <label className="block font-bold text-gray-800">Slideshow Images (Slides)</label>
            <label className="cursor-pointer inline-flex items-center px-3 py-1.5 bg-green-700 text-white hover:bg-green-800 rounded-lg text-[10px] font-bold shadow-sm transition-colors">
              <Plus className="w-3.5 h-3.5 mr-1" /> Add New Slide
              <input type="file" accept="image/*" className="hidden" onChange={handleSlideUpload} />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {(formData?.slides || []).map((slide, idx) => (
              <div key={idx} className="relative group aspect-video rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                <img src={slide} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => removeSlide(idx)}
                    className="p-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 shadow-sm"
                    title="Remove Slide"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/60 text-white text-[9px] rounded font-bold">
                  #{idx + 1}
                </div>
              </div>
            ))}
            {(formData?.slides || []).length === 0 && (
              <div className="col-span-full py-8 text-center border-2 border-dashed border-gray-200 rounded-xl text-gray-400 font-medium">
                No slides uploaded yet. Add images to show on the homepage.
              </div>
            )}
          </div>
          <p className="text-[10px] text-gray-400 italic mt-2">Recommended: Landscapes or aerial shots, min 1600x600px for best quality.</p>
        </div>

        <div className="flex justify-end pt-2">
          <SaveButton loading={slideshowSaving} label="Save Slideshow Settings" className="px-5 py-2 bg-green-700 text-white rounded-xl shadow-xs hover:bg-green-800 transition-colors" disabled={!formData} />
        </div>
      </form>
    </div>
  );
}

function CountyLogoManager() {
  const { countyBranding, saveCountyBranding, uploadFile, settingsLoaded } = useData();
  const [editingBranding, setEditingBranding] = useState<CountyBranding | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (settingsLoaded) setEditingBranding(countyBranding || { countyName: '', countyTagline: '', logoUrl: '' });
  }, [settingsLoaded, countyBranding]);

  const { loading: brandingSaving, run: runBrandingSave } = useAsyncAction(async () => {
    if (!editingBranding) return;
    await saveCountyBranding(editingBranding);
    try {
      const res = await fetch('/api/settings/countyBranding');
      if (res.ok) {
        const json = await res.json();
        setEditingBranding(json.value || editingBranding);
      }
    } catch (err) {}
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runBrandingSave()
      .then(() => {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      })
      .catch(() => {});
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadFile(file).then(url => {
        setEditingBranding(prev => ({ ...(prev || { countyName: '', countyTagline: '', logoUrl: '' }), logoUrl: url }));
      }).catch(err => {
        console.error('Logo upload failed:', err);
        compressAndReadImage(file).then(dataUrl => {
          setEditingBranding(prev => ({ ...(prev || { countyName: '', countyTagline: '', logoUrl: '' }), logoUrl: dataUrl }));
        });
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 pb-4">
        <h2 className="text-xl font-bold text-gray-900">County Coat of Arms & Branding</h2>
        <p className="text-xs text-gray-500 mt-0.5">Update official county seal, portal title, and motto.</p>
      </div>

      {savedSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center">
          <CheckCircle2 className="w-4 h-4 mr-2 text-green-600" />
          Branding configuration updated successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-gray-50 p-5 rounded-2xl border border-gray-200 text-xs">
        <div className="bg-white p-5 rounded-xl border border-gray-200 space-y-4">
          <label className="block font-bold text-gray-800 text-sm">Official County Logo (Coat of Arms)</label>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative shrink-0">
              {editingBranding?.logoUrl ? (
                <div className="relative group">
                  <img src={editingBranding!.logoUrl} alt="County Logo" className="w-24 h-24 object-contain bg-gray-50 rounded-lg border border-gray-200 p-2 shadow-sm" />
                  <button
                    type="button"
                    onClick={() => setEditingBranding(prev => ({ ...(prev || { countyName: '', countyTagline: '', logoUrl: '' }), logoUrl: '' }))}
                    className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1.5 hover:bg-red-700 shadow-sm transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="w-24 h-24 rounded-lg bg-gray-50 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400">
                  <Upload className="w-8 h-8 mb-1" />
                  <span className="text-[9px] font-bold">No Logo</span>
                </div>
              )}
            </div>

            <div className="flex-1 space-y-3 w-full">
              <p className="text-gray-500 text-[11px] leading-relaxed">
                Upload the official Taita Taveta County Coat of Arms. This will appear in the navigation bar and footer across the entire portal.
              </p>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer inline-flex items-center px-4 py-2 bg-green-700 text-white hover:bg-green-800 rounded-xl font-bold shadow-sm transition-colors">
                  <Upload className="w-4 h-4 mr-2" /> Upload New Seal
                  <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                </label>
                {editingBranding?.logoUrl && (
                  <button 
                    type="button"
                    onClick={() => setEditingBranding(prev => ({ ...(prev || { countyName: '', countyTagline: '', logoUrl: '' }), logoUrl: '' }))}
                    className="px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded-xl font-bold transition-colors"
                  >
                    Remove Seal
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-gray-700 mb-1">Official County Name</label>
            <input value={editingBranding?.countyName || ''} onChange={e => setEditingBranding(prev => ({ ...(prev || { countyName: '', countyTagline: '', logoUrl: '' }), countyName: e.target.value }))} className="w-full border rounded-xl px-3 py-2 bg-white outline-none font-bold" />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">County Tagline</label>
            <input value={editingBranding?.countyTagline || ''} onChange={e => setEditingBranding(prev => ({ ...(prev || { countyName: '', countyTagline: '', logoUrl: '' }), countyTagline: e.target.value }))} className="w-full border rounded-xl px-3 py-2 bg-white outline-none" />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <SaveButton loading={brandingSaving} label="Save Branding Configuration" disabled={!editingBranding} className="px-5 py-2 bg-green-700 text-white rounded-xl shadow-xs hover:bg-green-800 transition-colors disabled:opacity-60" />
        </div>
      </form>
    </div>
  );
}

function GovernorMessageManager() {
  const { governorMessage, saveGovernorMessage, uploadFile, settingsLoaded } = useData();
  const [editing, setEditing] = useState<GovernorMessage | null>(null);
  const [showUrlInput, setShowUrlInput] = useState<boolean>(false);
  const [photoUrlTemp, setPhotoUrlTemp] = useState<string>('');
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (settingsLoaded) {
      setEditing(governorMessage || { id: '', name: '', title: '', message: '', imageUrl: '' });
    }
  }, [settingsLoaded, governorMessage]);

  React.useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  const { loading: governorSaving, run: saveGovernorAction } = useAsyncAction(async () => {
    if (!editing) return;
    await saveGovernorMessage({ ...governorMessage, ...editing });
    try {
      const res = await fetch('/api/settings/governorMessage');
      if (res.ok) {
        const json = await res.json();
        setEditing(prev => ({ ...prev, ...(json.value || {}) } as any));
      }
    } catch (err) {}
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    saveGovernorAction()
      .then(() => {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      })
      .catch(() => {});
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;

    const previewUrl = URL.createObjectURL(file);
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    setLocalPreviewUrl(previewUrl);

    uploadFile(file)
      .then(url => {
        console.log('Governor uploadFile returned URL:', url);
        const img = new window.Image();
        img.onload = () => {
          if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
          }
          setLocalPreviewUrl(null);
          setEditing(prev => prev ? { ...prev, imageUrl: url } : prev);
        };
        img.onerror = (err) => {
          console.error('Governor uploaded image failed to load:', url, err);
          if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
          }
          setLocalPreviewUrl(null);
          compressAndReadImage(file).then(dataUrl => setEditing(prev => prev ? { ...prev, imageUrl: dataUrl } : prev));
        };
        img.src = url;
      })
      .catch(err => {
        console.error('Governor photo upload failed:', err);
        if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
        }
        setLocalPreviewUrl(null);
        compressAndReadImage(file).then(dataUrl => setEditing(prev => prev ? { ...prev, imageUrl: dataUrl } : prev));
      });
  };

  const handleAddPhotoUrl = () => {
    if (!editing || !photoUrlTemp.trim()) return;
    setEditing({ ...editing, imageUrl: photoUrlTemp.trim() });
    setPhotoUrlTemp('');
    setShowUrlInput(false);
  };

  if (!editing) {
    return (
      <div className="space-y-6">
        <div className="border-b border-gray-100 pb-4">
          <h2 className="text-xl font-bold text-gray-900">Message from H.E. The Governor</h2>
          <p className="text-xs text-gray-500 mt-0.5">Update the executive address, official title, and governor photograph.</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 text-sm text-gray-500">
          Loading governor statement settings...
        </div>
      </div>
    );
  }

  return (
      <div className="space-y-6">
        <div className="border-b border-gray-100 pb-4">
          <h2 className="text-xl font-bold text-gray-900">Message from H.E. The Governor</h2>
          <p className="text-xs text-gray-500 mt-0.5">Update the executive address, official title, and governor photograph.</p>
        </div>

      <form onSubmit={handleSubmit} className="space-y-5 bg-gray-50 p-5 sm:p-6 rounded-2xl border border-gray-200 text-xs">
        {/* Governor Photograph Section */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200 space-y-3">
          <label className="block font-bold text-gray-800 text-xs flex items-center">
            <Camera className="w-4 h-4 mr-1.5 text-emerald-700" />
            Governor Official Portrait Picture
          </label>

          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative shrink-0">
              {(localPreviewUrl || editing.imageUrl) ? (
                <img
                  src={localPreviewUrl ?? editing.imageUrl}
                  alt="Governor official portrait"
                  className="w-28 h-36 object-cover rounded-2xl shadow-md border-2 border-emerald-600/30"
                />
              ) : (
                <div className="w-28 h-36 bg-gray-100 rounded-2xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 p-2 text-center">
                  <UserCheck className="w-8 h-8 mb-1" />
                  <span className="text-[10px] font-bold">No Photo</span>
                </div>
              )}

              {(localPreviewUrl || editing.imageUrl) && (
                <button
                  type="button"
                  onClick={() => {
                    if (localPreviewUrl) {
                      URL.revokeObjectURL(localPreviewUrl);
                      setLocalPreviewUrl(null);
                    }
                    setEditing({ ...editing, imageUrl: '' });
                  }}
                  className="absolute -top-2 -right-2 p-1.5 bg-red-600 text-white rounded-full hover:bg-red-700 shadow-sm"
                  title="Remove Photo"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex-1 space-y-3 w-full">
              <p className="text-gray-500 leading-relaxed text-[11px]">
                Upload an official high-resolution photograph of His Excellency The Governor. Recommended size: 600x800px or higher.
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold cursor-pointer transition-colors shadow-2xs">
                  <Upload className="w-3.5 h-3.5 mr-1.5" />
                  Upload Photo File
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setShowUrlInput(!showUrlInput)}
                  className="inline-flex items-center px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-colors border border-gray-200"
                >
                  <LinkIcon className="w-3.5 h-3.5 mr-1.5" />
                  {showUrlInput ? 'Hide URL Input' : 'Add Image URL'}
                </button>
              </div>

              {showUrlInput && (
                <div className="flex items-center space-x-2 pt-1">
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={photoUrlTemp}
                    onChange={e => setPhotoUrlTemp(e.target.value)}
                    className="flex-1 bg-white border border-gray-300 rounded-xl px-3 py-1.5 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhotoUrl}
                    className="px-3.5 py-1.5 bg-emerald-700 text-white rounded-xl font-bold"
                  >
                    Set URL
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-gray-700 mb-1">Governor Full Name *</label>
            <input required value={editing.name || ''} onChange={e => setEditing({...editing, name: e.target.value})} className="w-full border rounded-xl px-3 py-2 bg-white outline-none font-bold text-gray-900" />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Title Designation *</label>
            <input required value={editing.title || ''} onChange={e => setEditing({...editing, title: e.target.value})} className="w-full border rounded-xl px-3 py-2 bg-white outline-none" />
          </div>
        </div>

        <div>
          <label className="block font-bold text-gray-700 mb-1">Welcome Address Message *</label>
          <textarea required rows={6} value={editing.message || ''} onChange={e => setEditing({...editing, message: e.target.value})} className="w-full border rounded-xl p-3 bg-white outline-none leading-relaxed" />
        </div>

        <div className="flex justify-end pt-2">
          <SaveButton
            loading={governorSaving}
            label="Save Governor Statement"
            className="px-5 py-2.5 bg-green-700 hover:bg-green-800 text-white rounded-xl shadow-xs"
          />
        </div>
      </form>
    </div>
  );
}
