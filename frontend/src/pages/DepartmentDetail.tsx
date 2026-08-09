import { useParams, Link } from 'react-router-dom';
import { Calendar, ArrowRight, User, Building2 } from 'lucide-react';
import { useData } from '../context/DataContext';

export function DepartmentDetail() {
  const { id } = useParams<{ id: string }>();
  const { departments, newsItems, eventItems, officials } = useData();
  
  const department = departments.find(d => d.id === id);
  const deptNews = newsItems.filter(n => n.departmentId === id);
  const deptEvents = eventItems.filter(e => e.departmentId === id);
  const deptOfficials = officials.filter(o => o.departmentId === id);
  
  // Linked sub-directorates
  const linkedDirectorates = departments.filter(d => d.parentId === id && !d.deleted);

  if (!department) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Department Not Found</h2>
          <Link to="/departments" className="text-green-600 hover:underline">Return to Departments</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-2 sm:px-3 lg:px-5">
        
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8 border-t-4 border-t-green-600">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{department.name}</h1>
          <div className="prose prose-green max-w-none">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Mandate</h3>
            <p className="text-gray-600 mb-6">{department.mandate}</p>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Description</h3>
            <p className="text-gray-600">{department.description}</p>
          </div>
        </div>

        {/* Linked Directorates & Sub-Units Section */}
        {linkedDirectorates.length > 0 && (
          <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 mb-8">
            <div className="flex items-center justify-between mb-6 border-b border-gray-100 pb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                  <Building2 className="w-6 h-6 mr-2 text-green-700" />
                  Directorates & Sub-Units
                </h2>
                <p className="text-sm text-gray-500 mt-1">Operational divisions and directorates executing department mandates.</p>
              </div>
              <span className="px-3 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full border border-green-200">
                {linkedDirectorates.length} {linkedDirectorates.length === 1 ? 'Directorate' : 'Directorates'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {linkedDirectorates.map(dir => (
                <div key={dir.id} className="bg-gray-50/80 rounded-xl p-5 border border-gray-200/80 hover:border-green-300 transition-all">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-[10px] font-bold text-green-700 uppercase tracking-wider px-2 py-0.5 bg-green-100 rounded">
                        {dir.code || dir.type || 'Directorate'}
                      </span>
                      <h3 className="text-base font-bold text-gray-900 mt-1">{dir.name}</h3>
                    </div>
                    {dir.headOfUnit && (
                      <span className="text-xs font-semibold text-gray-600 bg-white px-2.5 py-1 rounded-lg border border-gray-200 shadow-2xs shrink-0 flex items-center">
                        <User className="w-3 h-3 mr-1 text-gray-400" />
                        {dir.headOfUnit}
                      </span>
                    )}
                  </div>
                  {dir.description && <p className="text-xs text-gray-600 mb-2 leading-relaxed">{dir.description}</p>}
                  {dir.mandate && (
                    <div className="text-[11px] text-gray-500 bg-white p-2.5 rounded-lg border border-gray-100">
                      <span className="font-bold text-gray-700">Mandate: </span>
                      {dir.mandate}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content: News & Events */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Department News */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Department News</h2>
              {deptNews.length > 0 ? (
                <div className="space-y-6">
                  {deptNews.map(news => (
                    <article key={news.id} className="group">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-xs font-semibold px-2 py-1 rounded bg-green-50 text-green-700 uppercase tracking-wider">{news.category}</span>
                        <span className="text-sm text-gray-400">{news.date}</span>
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-green-700 transition-colors">{news.title}</h3>
                      <p className="text-gray-600 text-sm mb-2">{news.summary}</p>
                      <Link to="#" className="text-green-600 text-sm font-medium hover:underline inline-flex items-center">
                        Read full story <ArrowRight className="w-3 h-3 ml-1" />
                      </Link>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic">No recent news for this department.</p>
              )}
            </section>

            {/* Department Events */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Upcoming Events</h2>
              {deptEvents.length > 0 ? (
                <ul className="divide-y divide-gray-100">
                  {deptEvents.map(event => (
                    <li key={event.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-start">
                        <div className="flex-shrink-0 bg-gray-50 rounded-lg p-3 text-center border border-gray-100 mr-4">
                          <Calendar className="w-6 h-6 text-green-600 mx-auto mb-1" />
                          <span className="block text-xs font-semibold text-gray-500">{event.date}</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{event.title}</h4>
                          <p className="text-sm text-gray-500 mt-1">{event.location}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 italic">No upcoming events scheduled.</p>
              )}
            </section>
          </div>

          {/* Sidebar: Leadership */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-3">Department Leadership</h3>
              {deptOfficials.length > 0 ? (
                <div className="space-y-6">
                  {deptOfficials.map(official => (
                    <div key={official.id} className="flex items-center space-x-4">
                      {official.imagePlaceholder && official.imagePlaceholder.trim() !== '' ? (
                        <img src={official.imagePlaceholder} alt={official.name} className="w-16 h-16 rounded-full object-cover shadow-sm border border-gray-100" />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 border border-gray-200 shrink-0">
                          <User className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{official.name}</h4>
                        <p className="text-green-600 text-xs font-medium uppercase mt-1">{official.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic text-sm">Leadership information not available.</p>
              )}
            </div>
            
            <div className="bg-green-50 rounded-2xl border border-green-100 p-6">
              <h3 className="text-sm font-bold text-green-900 mb-2 uppercase tracking-wide">Quick Contact</h3>
              <p className="text-sm text-green-800 mb-4">Have an inquiry for this department?</p>
              <Link to="/contact" className="block w-full text-center bg-green-600 text-white font-medium py-2 rounded-lg hover:bg-green-700 transition-colors">
                Contact Us
              </Link>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
