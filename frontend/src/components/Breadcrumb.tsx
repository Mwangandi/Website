import { Link, useLocation } from 'react-router-dom';
import { Home, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { pageContainerClass } from './PageContainer';

export function Breadcrumb() {
  const location = useLocation();
  const { t } = useLanguage();
  const { departments } = useData();

  const pathname = location.pathname;

  // Don't render breadcrumbs on Home page
  if (pathname === '/') return null;

  const pathSegments = pathname.split('/').filter(Boolean);

  interface BreadcrumbItem {
    name: string;
    path: string;
    isCurrent: boolean;
  }

  const items: BreadcrumbItem[] = [];

  // Always start with Home
  items.push({
    name: t('nav.home') || 'Home',
    path: '/',
    isCurrent: false,
  });

  // Construct path items
  let accumulatedPath = '';

  pathSegments.forEach((segment, index) => {
    accumulatedPath += `/${segment}`;
    const isCurrent = index === pathSegments.length - 1;

    let name = segment;

    if (segment === 'about') {
      name = t('nav.about') || 'About Us';
    } else if (segment === 'departments') {
      name = t('nav.departments') || 'Departments';
    } else if (segment === 'tourism') {
      name = t('nav.tourism') || 'Tourism';
    } else if (segment === 'documents') {
      name = t('nav.documents') || 'Documents';
    } else if (segment === 'careers') {
      name = t('nav.careers') || 'Careers';
    } else if (segment === 'news') {
      name = t('nav.news') || 'News';
    } else if (segment === 'contact') {
      name = t('nav.contact') || 'Contact Us';
    } else if (segment === 'admin') {
      name = t('nav.admin') || 'Admin Dashboard';
    } else if (pathSegments[index - 1] === 'departments') {
      // If previous segment is 'departments', check department name by ID
      const dept = departments.find(d => d.id === segment);
      if (dept) {
        name = dept.name;
      } else {
        name = segment.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      }
    } else {
      name = segment.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    items.push({
      name,
      path: accumulatedPath,
      isCurrent,
    });
  });

  return (
    <nav
      aria-label="Breadcrumb"
      className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 shadow-2xs"
    >
      <div className={pageContainerClass + ' py-2.5'}>
        <ol className="flex items-center flex-wrap gap-1.5 text-xs sm:text-sm font-medium text-gray-600 dark:text-slate-400">
          {items.map((item, idx) => {
            const isFirst = idx === 0;

            return (
              <li key={item.path} className="flex items-center">
                {!isFirst && (
                  <ChevronRight
                    className="w-3.5 h-3.5 text-gray-400 dark:text-slate-600 mx-1.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                {item.isCurrent ? (
                  <span
                    aria-current="page"
                    className="font-semibold text-emerald-800 dark:text-emerald-400 truncate max-w-[200px] sm:max-w-md"
                  >
                    {item.name}
                  </span>
                ) : (
                  <Link
                    to={item.path}
                    className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors flex items-center focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-xs"
                  >
                    {isFirst && <Home className="w-3.5 h-3.5 mr-1 text-gray-500 dark:text-slate-400 shrink-0" aria-hidden="true" />}
                    <span>{item.name}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
