import React, { createContext, useState, useEffect, useContext } from 'react';
import { 
  departments as initialDepartments, 
  newsItems as initialNews, 
  eventItems as initialEvents, 
  officialDocuments as initialDocs,
  officials as initialOfficials,
  touristSites as initialSites,
  vacancies as initialVacancies, 
  initialGovernorMessage, 
  initialEmergencyAlert,
  initialHeroContent,
  initialCountyBranding,
  initialSystemUsers,
  initialAuditLogs,
  initialExecutiveRoleCategories
} from '../data';
import { 
  Department, 
  NewsItem, 
  EventItem, 
  Document, 
  Official, 
  TouristSite, 
  Vacancy, 
  GovernorMessage, 
  EmergencyAlert, 
  HeroContent, 
  CountyBranding,
  SlideshowItem,
  SystemUser,
  AuditLog,
  ExecutiveRoleCategory
} from '../types';

interface DataContextType {
  // Filtered active collections (for public display)
  departments: Department[];
  newsItems: NewsItem[];
  eventItems: EventItem[];
  documents: Document[];
  officials: Official[];
  touristSites: TouristSite[];
  vacancies: Vacancy[];
  systemUsers: SystemUser[];
  auditLogs: AuditLog[];
  executiveRoleCategories: ExecutiveRoleCategory[];

  // All collections including soft-deleted items (for admin management)
  allDepartments: Department[];
  allNewsItems: NewsItem[];
  allEventItems: EventItem[];
  allDocuments: Document[];
  allOfficials: Official[];
  allTouristSites: TouristSite[];
  allVacancies: Vacancy[];
  allSystemUsers: SystemUser[];
  allExecutiveRoleCategories: ExecutiveRoleCategory[];

  // Current logged in user context
  currentUser: SystemUser;
  setCurrentUser: (user: SystemUser) => void;

  // Audit Logs
  addAuditLog: (log: Omit<AuditLog, 'id' | 'timestamp' | 'userId' | 'userName' | 'userRole' | 'userEmail'> & {
    userId?: string;
    userName?: string;
    userRole?: any;
    userEmail?: string;
  }) => void;
  clearAuditLogs: () => void;

  // Global settings
  governorMessage: GovernorMessage;
  emergencyAlert: EmergencyAlert;
  heroContent: HeroContent;
  countyBranding: CountyBranding;
  // whether settings have been loaded from the backend
  settingsLoaded: boolean;
  slideshowItems: SlideshowItem[];

  // Save / Add / Update
  saveDepartment: (dept: Department) => void;
  saveNewsItem: (news: NewsItem) => void;
  saveEventItem: (event: EventItem) => void;
  saveDocument: (doc: Document) => void;
  saveOfficial: (official: Official) => void;
  saveTouristSite: (site: TouristSite) => void;
  saveVacancy: (vacancy: Vacancy) => void;
  saveSystemUser: (user: SystemUser) => void;
  saveExecutiveRoleCategory: (category: ExecutiveRoleCategory) => void;

  // Soft Delete (marks deleted = true)
  deleteDepartment: (id: string) => void;
  deleteNewsItem: (id: string) => void;
  deleteEventItem: (id: string) => void;
  deleteDocument: (id: string) => void;
  deleteOfficial: (id: string) => void;
  deleteTouristSite: (id: string) => void;
  deleteVacancy: (id: string) => void;
  deleteSystemUser: (id: string) => void;
  deleteExecutiveRoleCategory: (id: string) => void;

  // Archiving
  archiveVacancy: (id: string) => void;
  unarchiveVacancy: (id: string) => void;
  archiveDocument: (id: string) => void;
  unarchiveDocument: (id: string) => void;
  archiveTouristSite: (id: string) => void;
  unarchiveTouristSite: (id: string) => void;

  // Restore Soft-Deleted Items
  restoreDepartment: (id: string) => void;
  restoreNewsItem: (id: string) => void;
  restoreEventItem: (id: string) => void;
  restoreDocument: (id: string) => void;
  restoreOfficial: (id: string) => void;
  restoreTouristSite: (id: string) => void;
  restoreVacancy: (id: string) => void;
  restoreSystemUser: (id: string) => void;
  restoreExecutiveRoleCategory: (id: string) => void;

  // Hard Delete (Permanent removal)
  hardDeleteDepartment: (id: string) => void;
  hardDeleteNewsItem: (id: string) => void;
  hardDeleteEventItem: (id: string) => void;
  hardDeleteDocument: (id: string) => void;
  hardDeleteOfficial: (id: string) => void;
  hardDeleteTouristSite: (id: string) => void;
  hardDeleteVacancy: (id: string) => void;
  hardDeleteSystemUser: (id: string) => void;
  hardDeleteExecutiveRoleCategory: (id: string) => void;

  // Counters
  incrementVacancyViews: (id: string) => void;
  incrementVacancyDownloads: (id: string) => void;

  // Global Settings Savers
  saveGovernorMessage: (msg: GovernorMessage) => Promise<void> | void;
  saveEmergencyAlert: (alert: EmergencyAlert) => Promise<void> | void;
  saveHeroContent: (content: HeroContent) => Promise<void> | void;
  saveCountyBranding: (branding: CountyBranding) => Promise<void> | void;
  slideshowItems: SlideshowItem[];
  addSlideshowItem: (item: Omit<SlideshowItem, 'id' | 'createdAt' | 'updatedAt'>) => Promise<SlideshowItem>;
  updateSlideshowItem: (id: string, item: Partial<SlideshowItem>) => Promise<SlideshowItem>;
  deleteSlideshowItem: (id: string) => Promise<void>;
  reorderSlideshowItems: (order: { id: string; orderIndex: number }[]) => Promise<void>;
  uploadFile: (file: File) => Promise<string>;
  // Development / Debug toggles
  showDebugAuthInfo: boolean;
  setShowDebugAuthInfo: (v: boolean) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);
const API_BASE = (typeof import.meta !== 'undefined' && 'env' in import.meta && (import.meta as any).env?.VITE_API_BASE) || '/api';

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Raw state collections
  const [rawDepartments, setRawDepartments] = useState<Department[]>(initialDepartments);

  const [rawNewsItems, setRawNewsItems] = useState<NewsItem[]>(initialNews);

  const [rawEventItems, setRawEventItems] = useState<EventItem[]>(initialEvents);

  const [rawDocuments, setRawDocuments] = useState<Document[]>(initialDocs);

  const [rawOfficials, setRawOfficials] = useState<Official[]>(initialOfficials);

  const [rawTouristSites, setRawTouristSites] = useState<TouristSite[]>(initialSites);

  const [rawVacancies, setRawVacancies] = useState<Vacancy[]>(initialVacancies);

  const [rawSystemUsers, setRawSystemUsers] = useState<SystemUser[]>(initialSystemUsers);

  const [rawExecutiveRoleCategories, setRawExecutiveRoleCategories] = useState<ExecutiveRoleCategory[]>(initialExecutiveRoleCategories);

  const [currentUser, setCurrentUser] = useState<SystemUser>(initialSystemUsers[0]);

  const [governorMessage, setGovernorMessage] = useState<GovernorMessage>(initialGovernorMessage);

  const [emergencyAlert, setEmergencyAlert] = useState<EmergencyAlert>(initialEmergencyAlert);

  const [heroContent, setHeroContent] = useState<HeroContent>(initialHeroContent);

  const [countyBranding, setCountyBranding] = useState<CountyBranding>(initialCountyBranding);
  const [settingsLoaded, setSettingsLoaded] = useState<boolean>(false);
  const [slideshowItems, setSlideshowItems] = useState<SlideshowItem[]>([]);

  // Development / Debug toggles
  const [showDebugAuthInfo, setShowDebugAuthInfo] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('showDebugAuthInfo') === '1';
    }
    return false;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);

  // Save to localStorage
  // Added backend load
  useEffect(() => {
    fetch(`${API_BASE}/data`)
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          if (data.departments) setRawDepartments(data.departments);
          if (data.newsItems) setRawNewsItems(data.newsItems);
          if (data.eventItems) setRawEventItems(data.eventItems);
          if (data.documents) setRawDocuments(data.documents);
          if (data.officials) setRawOfficials(data.officials);
          if (data.touristSites) setRawTouristSites(data.touristSites);
          if (data.vacancies) setRawVacancies(data.vacancies);
          if (data.systemUsers) {
            // Normalize backend users to frontend SystemUser shape, then merge with initialSystemUsers
            const backendUsers: any[] = data.systemUsers || [];
            const normalized = backendUsers.map((bu, idx) => ({
              id: bu.id ? String(bu.id) : `backend-${idx}-${Date.now()}`,
              name: bu.name || bu.full_name || 'Unnamed',
              email: (bu.email || '').toLowerCase(),
              payrollNumber: bu.payroll_number || bu.payrollNumber || undefined,
              password: bu.password || undefined,
              role: bu.role || 'User',
              departmentIds: bu.department_ids || bu.departmentIds || ['*'],
              status: bu.status || 'Active',
              createdAt: bu.created_at || bu.createdAt || undefined,
              lastLogin: bu.last_login || bu.lastLogin || undefined,
              permissions: {
                canAdd: bu.permissions?.can_add ?? bu.permissions?.canAdd ?? false,
                canEdit: bu.permissions?.can_edit ?? bu.permissions?.canEdit ?? false,
                canSoftDelete: bu.permissions?.can_soft_delete ?? bu.permissions?.canSoftDelete ?? false,
                canHardDelete: bu.permissions?.can_hard_delete ?? bu.permissions?.canHardDelete ?? false,
                canManageUsers: bu.permissions?.can_manage_users ?? bu.permissions?.canManageUsers ?? false,
                canManageGlobalSettings: bu.permissions?.can_manage_global_settings ?? bu.permissions?.canManageGlobalSettings ?? false,
              },
              deleted: bu.deleted || false,
            } as any));

            const merged = [
              ...normalized,
              ...initialSystemUsers.filter((fu) => !normalized.some(nu => nu.email && nu.email.toLowerCase() === fu.email.toLowerCase()))
            ];
            setRawSystemUsers(merged as any);
          }
          if (data.executiveRoleCategories) setRawExecutiveRoleCategories(data.executiveRoleCategories);
          if (data.auditLogs) setAuditLogs(data.auditLogs);
        }
      })
      .catch(console.error);

    fetch(`${API_BASE}/settings`)
      .then(res => res.ok ? res.json() : Promise.reject(new Error('Failed to load settings')))
      .then(data => {
        if (data.emergencyAlert) setEmergencyAlert(data.emergencyAlert);
        if (data.heroContent) setHeroContent(data.heroContent);
        if (data.countyBranding) setCountyBranding(data.countyBranding);
        if (data.governorMessage) setGovernorMessage(data.governorMessage);
      })
      .catch(console.error)
      .finally(() => setSettingsLoaded(true));

    fetch(`${API_BASE}/slideshow`)
      .then(res => res.ok ? res.json() : Promise.reject(new Error('Failed to load slideshow items')))
      .then(data => {
        if (Array.isArray(data)) {
          setSlideshowItems(data as SlideshowItem[]);
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('showDebugAuthInfo', showDebugAuthInfo ? '1' : '0');
    }
  }, [showDebugAuthInfo]);

  // Audit Log Helper
  const addAuditLog = (logData: Omit<AuditLog, 'id' | 'timestamp' | 'userId' | 'userName' | 'userRole' | 'userEmail'> & {
    userId?: string;
    userName?: string;
    userRole?: any;
    userEmail?: string;
  }) => {
    const now = new Date();
    const formattedTimestamp = now.toISOString().replace('T', ' ').substring(0, 19);

    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: formattedTimestamp,
      userId: logData.userId || currentUser.id,
      userName: logData.userName || currentUser.name,
      userRole: logData.userRole || currentUser.role,
      userEmail: logData.userEmail || currentUser.email,
      action: logData.action,
      module: logData.module,
      details: logData.details,
      departmentId: logData.departmentId,
      ipAddress: logData.ipAddress || '197.232.88.14'
    };

    setAuditLogs(prev => [newLog, ...prev]);

    fetch(`${API_BASE}/data/auditLogs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newLog)
    }).catch(console.error);
  };

  const clearAuditLogs = () => {
    setAuditLogs([]);
  };

  const handleSetCurrentUser = (user: SystemUser) => {
    setCurrentUser(user);
    addAuditLog({
      action: 'SESSION_SWITCH',
      module: 'System',
      details: `Switched active session to ${user.role}: ${user.name} (${user.email})`,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      userEmail: user.email
    });
  };


  // Derived Active Collections for Public Display
  const departments = rawDepartments.filter(d => !d.deleted);
  const newsItems = rawNewsItems.filter(n => !n.deleted);
  const eventItems = rawEventItems.filter(e => !e.deleted);
  const documents = rawDocuments.filter(d => !d.deleted);
  const officials = rawOfficials.filter(o => !o.deleted);
  const touristSites = rawTouristSites.filter(t => !t.deleted);
  const vacancies = rawVacancies.filter(v => !v.deleted);
  const systemUsers = rawSystemUsers.filter(u => !u.deleted);
  const executiveRoleCategories = rawExecutiveRoleCategories.filter(c => !c.deleted);

  // SAVE HANDLERS
  
  const syncToBackend = (table: string, item: any) => {
    const payload = {
      ...item,
      auditUserId: currentUser?.id,
      auditUserName: currentUser?.name,
      auditUserRole: currentUser?.role,
      auditUserEmail: currentUser?.email,
    };

    fetch(`${API_BASE}/data/${table}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(console.error);
  };

  const deleteFromBackend = (table: string, id: string, options?: { permanent?: boolean }) => {
    const query = options?.permanent ? '?permanent=true' : '';
    const payload = {
      auditUserId: currentUser?.id,
      auditUserName: currentUser?.name,
      auditUserRole: currentUser?.role,
      auditUserEmail: currentUser?.email,
    };

    fetch(`${API_BASE}/data/${table}/${id}${query}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(console.error);
  };

  const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', file.type.startsWith('image/') ? 'image' : 'document');

    const response = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Failed to upload file to server.');
    }

    const data = await response.json();
    return data.url as string;
  };

  const saveDepartment = (dept: Department) => { syncToBackend("departments", { ...dept, deleted: false }); 
    setRawDepartments(prev => {
      const exists = prev.find(d => d.id === dept.id);
      if (exists) return prev.map(d => d.id === dept.id ? { ...dept, deleted: false } : d);
      return [...prev, { ...dept, deleted: false }];
    });
  };

  const saveNewsItem = (news: NewsItem) => { syncToBackend("newsItems", { ...news, deleted: false }); 
    setRawNewsItems(prev => {
      const exists = prev.find(n => n.id === news.id);
      if (exists) return prev.map(n => n.id === news.id ? { ...news, deleted: false } : n);
      return [{ ...news, deleted: false }, ...prev];
    });
  };

  const saveEventItem = (event: EventItem) => { syncToBackend("eventItems", { ...event, deleted: false }); 
    setRawEventItems(prev => {
      const exists = prev.find(e => e.id === event.id);
      if (exists) return prev.map(e => e.id === event.id ? { ...event, deleted: false } : e);
      return [{ ...event, deleted: false }, ...prev];
    });
  };

  const saveDocument = (doc: Document) => { syncToBackend("documents", { ...doc, deleted: false }); 
    setRawDocuments(prev => {
      const exists = prev.find(d => d.id === doc.id);
      if (exists) return prev.map(d => d.id === doc.id ? { ...doc, deleted: false } : d);
      return [{ ...doc, deleted: false }, ...prev];
    });
  };

  const saveOfficial = (official: Official) => { syncToBackend("officials", { ...official, deleted: false }); 
    setRawOfficials(prev => {
      const exists = prev.find(o => o.id === official.id);
      if (exists) return prev.map(o => o.id === official.id ? { ...official, deleted: false } : o);
      return [...prev, { ...official, deleted: false }];
    });
  };

  const saveTouristSite = (site: TouristSite) => { syncToBackend("touristSites", { ...site, deleted: false }); 
    setRawTouristSites(prev => {
      const exists = prev.find(s => s.id === site.id);
      if (exists) return prev.map(s => s.id === site.id ? { ...site, deleted: false } : s);
      return [...prev, { ...site, deleted: false }];
    });
  };

  const saveVacancy = (vacancy: Vacancy) => { syncToBackend("vacancies", { ...vacancy, deleted: false }); 
    setRawVacancies(prev => {
      const exists = prev.find(v => v.id === vacancy.id);
      if (exists) return prev.map(v => v.id === vacancy.id ? { ...vacancy, deleted: false } : v);
      return [{ ...vacancy, deleted: false }, ...prev];
    });
  };

  const saveSystemUser = (user: SystemUser) => { syncToBackend("systemUsers", { ...user, deleted: false }); 
    setRawSystemUsers(prev => {
      const exists = prev.find(u => u.id === user.id);
      if (exists) return prev.map(u => u.id === user.id ? { ...user, deleted: false } : u);
      return [...prev, { ...user, deleted: false }];
    });
    if (currentUser.id === user.id) {
      setCurrentUser(user);
    }
  };

  const saveExecutiveRoleCategory = (category: ExecutiveRoleCategory) => { syncToBackend("executiveRoleCategories", { ...category, deleted: false }); 
    setRawExecutiveRoleCategories(prev => {
      const exists = prev.find(c => c.id === category.id);
      if (exists) return prev.map(c => c.id === category.id ? { ...category, deleted: false } : c);
      return [...prev, { ...category, id: category.id || `cat-${Date.now()}`, deleted: false }];
    });
  };

  // SOFT DELETE HANDLERS
  const deleteDepartment = (id: string) => { const item = rawDepartments.find(i => i.id === id); if(item) syncToBackend("departments", { ...item, deleted: true }); 
    setRawDepartments(prev => prev.map(d => d.id === id ? { ...d, deleted: true, deletedAt: new Date().toISOString(), deletedBy: currentUser?.name || 'System Admin' } : d));
  };
  const deleteNewsItem = (id: string) => { const item = rawNewsItems.find(i => i.id === id); if(item) syncToBackend("newsItems", { ...item, deleted: true }); 
    setRawNewsItems(prev => prev.map(n => n.id === id ? { ...n, deleted: true, deletedAt: new Date().toISOString(), deletedBy: currentUser?.name || 'System Admin' } : n));
  };
  const deleteEventItem = (id: string) => { const item = rawEventItems.find(i => i.id === id); if(item) syncToBackend("eventItems", { ...item, deleted: true }); 
    setRawEventItems(prev => prev.map(e => e.id === id ? { ...e, deleted: true, deletedAt: new Date().toISOString(), deletedBy: currentUser?.name || 'System Admin' } : e));
  };
  const deleteDocument = (id: string) => { const item = rawDocuments.find(i => i.id === id); if(item) syncToBackend("documents", { ...item, deleted: true }); 
    setRawDocuments(prev => prev.map(d => d.id === id ? { ...d, deleted: true, deletedAt: new Date().toISOString(), deletedBy: currentUser?.name || 'System Admin' } : d));
  };
  const deleteOfficial = (id: string) => { const item = rawOfficials.find(i => i.id === id); if(item) syncToBackend("officials", { ...item, deleted: true }); 
    setRawOfficials(prev => prev.map(o => o.id === id ? { ...o, deleted: true, deletedAt: new Date().toISOString(), deletedBy: currentUser?.name || 'System Admin' } : o));
  };
  const deleteTouristSite = (id: string) => { const item = rawTouristSites.find(i => i.id === id); if(item) syncToBackend("touristSites", { ...item, deleted: true }); 
    setRawTouristSites(prev => prev.map(t => t.id === id ? { ...t, deleted: true, deletedAt: new Date().toISOString(), deletedBy: currentUser?.name || 'System Admin' } : t));
  };
  const deleteVacancy = (id: string) => { const item = rawVacancies.find(i => i.id === id); if(item) syncToBackend("vacancies", { ...item, deleted: true }); 
    setRawVacancies(prev => prev.map(v => v.id === id ? { ...v, deleted: true, deletedAt: new Date().toISOString(), deletedBy: currentUser?.name || 'System Admin' } : v));
  };
  const deleteSystemUser = (id: string) => { const item = rawSystemUsers.find(i => i.id === id); if(item) syncToBackend("systemUsers", { ...item, deleted: true }); 
    setRawSystemUsers(prev => prev.map(u => u.id === id ? { ...u, deleted: true, deletedAt: new Date().toISOString(), deletedBy: currentUser?.name || 'System Admin' } : u));
  };
  const deleteExecutiveRoleCategory = (id: string) => { const item = rawExecutiveRoleCategories.find(i => i.id === id); if(item) syncToBackend("executiveRoleCategories", { ...item, deleted: true }); 
    setRawExecutiveRoleCategories(prev => prev.map(c => c.id === id ? { ...c, deleted: true, deletedAt: new Date().toISOString(), deletedBy: currentUser?.name || 'System Admin' } : c));
  };

  // ARCHIVE HANDLERS
  const archiveVacancy = (id: string) => {
    const item = rawVacancies.find(v => v.id === id);
    if (item) {
      const updated = { ...item, archived: true, archivedAt: new Date().toISOString(), archivedBy: currentUser?.name || 'System Admin' };
      syncToBackend('vacancies', updated);
      setRawVacancies(prev => prev.map(v => v.id === id ? updated : v));
    }
  };
  const unarchiveVacancy = (id: string) => {
    const item = rawVacancies.find(v => v.id === id);
    if (item) {
      const updated = { ...item, archived: false, archivedAt: undefined, archivedBy: undefined };
      syncToBackend('vacancies', updated);
      setRawVacancies(prev => prev.map(v => v.id === id ? updated : v));
    }
  };
  const archiveDocument = (id: string) => {
    const item = rawDocuments.find(d => d.id === id);
    if (item) {
      const updated = { ...item, archived: true, archivedAt: new Date().toISOString(), archivedBy: currentUser?.name || 'System Admin' };
      syncToBackend('documents', updated);
      setRawDocuments(prev => prev.map(d => d.id === id ? updated : d));
    }
  };
  const unarchiveDocument = (id: string) => {
    const item = rawDocuments.find(d => d.id === id);
    if (item) {
      const updated = { ...item, archived: false, archivedAt: undefined, archivedBy: undefined };
      syncToBackend('documents', updated);
      setRawDocuments(prev => prev.map(d => d.id === id ? updated : d));
    }
  };

  const archiveTouristSite = (id: string) => {
    const item = rawTouristSites.find(t => t.id === id);
    if (item) {
      const updated = { ...item, archived: true, archivedAt: new Date().toISOString(), archivedBy: currentUser?.name || 'System Admin' };
      syncToBackend('touristSites', updated);
      setRawTouristSites(prev => prev.map(t => t.id === id ? updated : t));
    }
  };
  const unarchiveTouristSite = (id: string) => {
    const item = rawTouristSites.find(t => t.id === id);
    if (item) {
      const updated = { ...item, archived: false, archivedAt: undefined, archivedBy: undefined };
      syncToBackend('touristSites', updated);
      setRawTouristSites(prev => prev.map(t => t.id === id ? updated : t));
    }
  };

  // RESTORE HANDLERS
  const restoreDepartment = (id: string) => { const item = rawDepartments.find(i => i.id === id); if(item) syncToBackend("departments", { ...item, deleted: false }); 
    setRawDepartments(prev => prev.map(d => d.id === id ? { ...d, deleted: false, deletedAt: undefined, deletedBy: undefined } : d));
  };
  const restoreNewsItem = (id: string) => { const item = rawNewsItems.find(i => i.id === id); if(item) syncToBackend("newsItems", { ...item, deleted: false }); 
    setRawNewsItems(prev => prev.map(n => n.id === id ? { ...n, deleted: false, deletedAt: undefined, deletedBy: undefined } : n));
  };
  const restoreEventItem = (id: string) => { const item = rawEventItems.find(i => i.id === id); if(item) syncToBackend("eventItems", { ...item, deleted: false }); 
    setRawEventItems(prev => prev.map(e => e.id === id ? { ...e, deleted: false, deletedAt: undefined, deletedBy: undefined } : e));
  };
  const restoreDocument = (id: string) => { const item = rawDocuments.find(i => i.id === id); if(item) syncToBackend("documents", { ...item, deleted: false }); 
    setRawDocuments(prev => prev.map(d => d.id === id ? { ...d, deleted: false, deletedAt: undefined, deletedBy: undefined } : d));
  };
  const restoreOfficial = (id: string) => { const item = rawOfficials.find(i => i.id === id); if(item) syncToBackend("officials", { ...item, deleted: false }); 
    setRawOfficials(prev => prev.map(o => o.id === id ? { ...o, deleted: false, deletedAt: undefined, deletedBy: undefined } : o));
  };
  const restoreTouristSite = (id: string) => { const item = rawTouristSites.find(i => i.id === id); if(item) syncToBackend("touristSites", { ...item, deleted: false }); 
    setRawTouristSites(prev => prev.map(t => t.id === id ? { ...t, deleted: false, deletedAt: undefined, deletedBy: undefined } : t));
  };
  const restoreVacancy = (id: string) => { const item = rawVacancies.find(i => i.id === id); if(item) syncToBackend("vacancies", { ...item, deleted: false }); 
    setRawVacancies(prev => prev.map(v => v.id === id ? { ...v, deleted: false, deletedAt: undefined, deletedBy: undefined } : v));
  };
  const restoreSystemUser = (id: string) => { const item = rawSystemUsers.find(i => i.id === id); if(item) syncToBackend("systemUsers", { ...item, deleted: false }); 
    setRawSystemUsers(prev => prev.map(u => u.id === id ? { ...u, deleted: false, deletedAt: undefined, deletedBy: undefined } : u));
  };

const restoreExecutiveRoleCategory = (id: string) => { const item = rawExecutiveRoleCategories.find(i => i.id === id); if(item) syncToBackend("executiveRoleCategories", { ...item, deleted: false }); 
    setRawExecutiveRoleCategories(prev => prev.map(c => c.id === id ? { ...c, deleted: false, deletedAt: undefined, deletedBy: undefined } : c));
  };

  // HARD DELETE HANDLERS
  const hardDeleteDepartment = (id: string) => {
    deleteFromBackend('departments', id, { permanent: true });
    setRawDepartments(prev => prev.filter(d => d.id !== id));
  };
  const hardDeleteNewsItem = (id: string) => {
    deleteFromBackend('newsItems', id, { permanent: true });
    setRawNewsItems(prev => prev.filter(n => n.id !== id));
  };
  const hardDeleteEventItem = (id: string) => {
    deleteFromBackend('eventItems', id, { permanent: true });
    setRawEventItems(prev => prev.filter(e => e.id !== id));
  };
  const hardDeleteDocument = (id: string) => {
    deleteFromBackend('documents', id, { permanent: true });
    setRawDocuments(prev => prev.filter(d => d.id !== id));
  };
  const hardDeleteOfficial = (id: string) => {
    deleteFromBackend('officials', id, { permanent: true });
    setRawOfficials(prev => prev.filter(o => o.id !== id));
  };
  const hardDeleteTouristSite = (id: string) => {
    deleteFromBackend('touristSites', id, { permanent: true });
    setRawTouristSites(prev => prev.filter(t => t.id !== id));
  };
  const hardDeleteVacancy = (id: string) => {
    deleteFromBackend('vacancies', id, { permanent: true });
    setRawVacancies(prev => prev.filter(v => v.id !== id));
  };
  const hardDeleteSystemUser = (id: string) => {
    deleteFromBackend('systemUsers', id, { permanent: true });
    setRawSystemUsers(prev => prev.filter(u => u.id !== id));
  };
  const hardDeleteExecutiveRoleCategory = (id: string) => {
    deleteFromBackend('executiveRoleCategories', id, { permanent: true });
    setRawExecutiveRoleCategories(prev => prev.filter(c => c.id !== id));
  };

  const incrementVacancyViews = (id: string) => {
    setRawVacancies(prev => prev.map(v => v.id === id ? { ...v, viewsCount: (v.viewsCount || 0) + 1 } : v));
  };

  const incrementVacancyDownloads = (id: string) => {
    setRawVacancies(prev => prev.map(v => v.id === id ? { ...v, downloadsCount: (v.downloadsCount || 0) + 1 } : v));
  };

  const syncSettingToBackend = async (key: string, value: any) => {
    // upload any embedded data-URI images/documents inside the value before PUT
    const uploadDataUriRecursively = async (v: any): Promise<any> => {
      if (typeof v === 'string' && v.startsWith('data:')) {
        const res = await fetch(v);
        const blob = await res.blob();
        const file = new File([blob], 'upload', { type: blob.type });
        try {
          const url = await uploadFile(file);
          return url;
        } catch (err) {
          console.error('uploadDataUri failed:', err);
          return v;
        }
      }

      if (Array.isArray(v)) {
        const out = [] as any[];
        for (const it of v) {
          out.push(await uploadDataUriRecursively(it));
        }
        return out;
      }

      if (v && typeof v === 'object') {
        const obj: any = {};
        for (const [k, val] of Object.entries(v)) {
          obj[k] = await uploadDataUriRecursively(val);
        }
        return obj;
      }

      return v;
    };

    try {
      const prepared = await uploadDataUriRecursively(value);

      const resp = await fetch(`${API_BASE}/settings/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: prepared })
      });

      if (!resp.ok) {
        const text = await resp.text();
        console.error('Failed to save setting', key, text);
        throw new Error(text);
      }

      const data = await resp.json();
      if (data && data.key && data.value) {
        if (data.key === 'governorMessage') setGovernorMessage(data.value as any);
        if (data.key === 'emergencyAlert') setEmergencyAlert(data.value as any);
        if (data.key === 'heroContent') setHeroContent(data.value as any);
        if (data.key === 'countyBranding') setCountyBranding(data.value as any);
      }

      return data;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };
  const saveGovernorMessage = async (msg: GovernorMessage) => {
    const fullPayload = { ...governorMessage, ...msg };
    // optimistic UI update, backend will overwrite with canonical value on response
    setGovernorMessage(fullPayload);
    await syncSettingToBackend('governorMessage', fullPayload);
  };

  const saveEmergencyAlert = async (alert: EmergencyAlert) => {
    setEmergencyAlert(alert);
    await syncSettingToBackend('emergencyAlert', alert);
  };

  const saveHeroContent = async (content: HeroContent) => {
    setHeroContent(content);
    await syncSettingToBackend('heroContent', content);
  };

  const saveCountyBranding = async (branding: CountyBranding) => {
    setCountyBranding(branding);
    await syncSettingToBackend('countyBranding', branding);
  };

  const addSlideshowItem = async (item: Omit<SlideshowItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await fetch(`${API_BASE}/slideshow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });

    if (!response.ok) {
      throw new Error('Failed to create slideshow item');
    }

    const created = await response.json();
    setSlideshowItems(prev => [...prev, created].sort((a, b) => a.orderIndex - b.orderIndex));
    return created;
  };

  const updateSlideshowItem = async (id: string, item: Partial<SlideshowItem>) => {
    const response = await fetch(`${API_BASE}/slideshow/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });

    if (!response.ok) {
      throw new Error('Failed to update slideshow item');
    }

    const updated = await response.json();
    setSlideshowItems(prev => prev.map(slide => slide.id === id ? updated : slide).sort((a, b) => a.orderIndex - b.orderIndex));
    return updated;
  };

  const deleteSlideshowItem = async (id: string) => {
    const response = await fetch(`${API_BASE}/slideshow/${id}`, { method: 'DELETE' });
    if (!response.ok) {
      throw new Error('Failed to delete slideshow item');
    }

    setSlideshowItems(prev => prev.filter(item => item.id !== id));
  };

  const reorderSlideshowItems = async (order: { id: string; orderIndex: number }[]) => {
    const response = await fetch(`${API_BASE}/slideshow/reorder`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order }),
    });

    if (!response.ok) {
      throw new Error('Failed to reorder slideshow items');
    }

    setSlideshowItems(prev => prev.map(item => {
      const match = order.find(orderItem => orderItem.id === item.id);
      return match ? { ...item, orderIndex: match.orderIndex } : item;
    }).sort((a, b) => a.orderIndex - b.orderIndex));
  };

  return (
    <DataContext.Provider value={{
      departments, newsItems, eventItems, documents, officials, touristSites, vacancies, systemUsers, executiveRoleCategories,
      auditLogs,
      allDepartments: rawDepartments,
      allNewsItems: rawNewsItems,
      allEventItems: rawEventItems,
      allDocuments: rawDocuments,
      allOfficials: rawOfficials,
      allTouristSites: rawTouristSites,
      allVacancies: rawVacancies,
      allSystemUsers: rawSystemUsers,
      allExecutiveRoleCategories: rawExecutiveRoleCategories,

      currentUser,
      setCurrentUser: handleSetCurrentUser,

      addAuditLog,
      clearAuditLogs,

      governorMessage, emergencyAlert, heroContent, countyBranding, slideshowItems,
      settingsLoaded,

      saveDepartment, saveNewsItem, saveEventItem, saveDocument, saveOfficial, saveTouristSite, saveVacancy, saveSystemUser, saveExecutiveRoleCategory,
      deleteDepartment, deleteNewsItem, deleteEventItem, deleteDocument, deleteOfficial, deleteTouristSite, deleteVacancy, deleteSystemUser, deleteExecutiveRoleCategory,
      archiveVacancy, unarchiveVacancy, archiveDocument, unarchiveDocument, archiveTouristSite, unarchiveTouristSite,
      restoreDepartment, restoreNewsItem, restoreEventItem, restoreDocument, restoreOfficial, restoreTouristSite, restoreVacancy, restoreSystemUser, restoreExecutiveRoleCategory,
      hardDeleteDepartment, hardDeleteNewsItem, hardDeleteEventItem, hardDeleteDocument, hardDeleteOfficial, hardDeleteTouristSite, hardDeleteVacancy, hardDeleteSystemUser, hardDeleteExecutiveRoleCategory,

      incrementVacancyViews, incrementVacancyDownloads,
      addSlideshowItem, updateSlideshowItem, deleteSlideshowItem, reorderSlideshowItems,
      uploadFile,
      saveGovernorMessage, saveEmergencyAlert, saveHeroContent, saveCountyBranding,
      showDebugAuthInfo, setShowDebugAuthInfo
    }}>
      {children}
    </DataContext.Provider>
  );

};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
