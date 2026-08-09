import { Link } from 'react-router-dom';
import { ArrowRight, Landmark, Building2 } from 'lucide-react';
import { useData } from '../context/DataContext';

export function Departments() {
  const { departments } = useData();

  // Top-level parent departments only
  const parentDepartments = departments.filter(d => (d.type === 'Department' || (!d.type && !d.parentId)) && !d.deleted);

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-2 sm:px-3 lg:px-5">
        <div className="mb-12 text-center max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">County Departments</h1>
          <p className="text-lg text-gray-600">
            The County Government of Taita Taveta operates through executive departments and specialized directorates, each tasked with specific mandates to serve the public and drive development.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {parentDepartments.map(dept => {
            const linkedDirs = departments.filter(d => d.parentId === dept.id && !d.deleted);

            return (
              <Link 
                key={dept.id} 
                to={`/departments/${dept.id}`}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-green-200 transition-all group flex flex-col h-full"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors shrink-0">
                    <Landmark className="w-6 h-6" />
                  </div>
                  {linkedDirs.length > 0 && (
                    <span className="px-2.5 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-lg border border-green-100 flex items-center">
                      <Building2 className="w-3.5 h-3.5 mr-1" />
                      {linkedDirs.length} {linkedDirs.length === 1 ? 'Directorate' : 'Directorates'}
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-bold text-gray-900 mb-3">{dept.name}</h2>
                <p className="text-gray-600 text-sm mb-6 flex-grow leading-relaxed line-clamp-3">{dept.description}</p>
                
                {linkedDirs.length > 0 && (
                  <div className="mb-4 pt-3 border-t border-gray-100">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Directorates:</span>
                    <div className="flex flex-wrap gap-1">
                      {linkedDirs.slice(0, 3).map(dir => (
                        <span key={dir.id} className="text-[10px] font-medium bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                          {dir.name}
                        </span>
                      ))}
                      {linkedDirs.length > 3 && (
                        <span className="text-[10px] font-bold text-green-700 px-1 py-0.5">
                          +{linkedDirs.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="text-green-600 text-sm font-medium flex items-center mt-auto pt-2">
                  View Department <ArrowRight className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
