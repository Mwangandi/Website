import { useData } from '../context/DataContext';
import { User } from 'lucide-react';

export function About() {
  const { officials, departments } = useData();

  const getDepartmentName = (deptId?: string) => {
    if (!deptId) return null;
    return departments.find(d => d.id === deptId)?.name;
  };

  const governor = officials.find(o => o.type === 'Governor');
  const deputyGovernor = officials.find(o => o.type === 'Deputy Governor');
  const countySecretary = officials.find(o => o.type === 'County Secretary');
  const countyAttorney = officials.find(o => o.type === 'County Attorney');
  const cecms = officials.filter(o => o.type === 'CECM');
  const ccos = officials.filter(o => o.type === 'CCO');

  const renderAvatar = (src?: string, alt?: string, className: string = "w-28 h-28 object-cover rounded-full shadow-sm mb-4 border-2 border-green-500/20") => {
    if (src && src.trim() !== '') {
      return <img src={src} alt={alt || 'Official'} className={className} />;
    }
    return (
      <div className={`${className} bg-gray-100 flex items-center justify-center text-gray-400 border border-gray-200`}>
        <User className="w-1/2 h-1/2 text-gray-400" />
      </div>
    );
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-2 sm:px-3 lg:px-5">
        {/* Page Header */}
        <div className="mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Government Structure</h1>
          <p className="text-lg text-gray-600 max-w-3xl">
            Meet the leadership team dedicated to driving sustainable development, improving service delivery, and enhancing the livelihoods of the people of Taita Taveta County.
          </p>
        </div>

        {/* Executive Leadership */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 border-b border-gray-200 pb-3">County Executive Leadership</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-10">
            {governor && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col items-center p-8 text-center">
                {renderAvatar(governor.imagePlaceholder, governor.name, "w-40 h-40 object-cover rounded-full shadow-md mb-6 border-4 border-white")}
                <h3 className="text-2xl font-bold text-gray-900 mb-1">{governor.name}</h3>
                <p className="text-green-700 font-semibold tracking-wide uppercase text-sm mb-4">{governor.role}</p>
                <p className="text-gray-600 text-sm">{governor.profile || 'Leading the executive team to deliver on the county\'s mandate and development agenda.'}</p>
              </div>
            )}
            {deputyGovernor && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col items-center p-8 text-center">
                {renderAvatar(deputyGovernor.imagePlaceholder, deputyGovernor.name, "w-40 h-40 object-cover rounded-full shadow-md mb-6 border-4 border-white")}
                <h3 className="text-2xl font-bold text-gray-900 mb-1">{deputyGovernor.name}</h3>
                <p className="text-green-700 font-semibold tracking-wide uppercase text-sm mb-4">{deputyGovernor.role}</p>
                <p className="text-gray-600 text-sm">{deputyGovernor.profile || 'Assisting the Governor in the administration and management of county affairs.'}</p>
              </div>
            )}
          </div>

          {/* County Secretary & County Attorney */}
          {(countySecretary || countyAttorney) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {countySecretary && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col items-center p-6 text-center">
                  {renderAvatar(countySecretary.imagePlaceholder, countySecretary.name, "w-32 h-32 object-cover rounded-full shadow-sm mb-4 border-2 border-green-600/30")}
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{countySecretary.name}</h3>
                  <p className="text-green-700 font-semibold tracking-wide uppercase text-xs mb-3">{countySecretary.role}</p>
                  <p className="text-gray-600 text-xs">{countySecretary.profile || 'Head of County Public Service and Secretary to Executive Committee.'}</p>
                </div>
              )}
              {countyAttorney && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col items-center p-6 text-center">
                  {renderAvatar(countyAttorney.imagePlaceholder, countyAttorney.name, "w-32 h-32 object-cover rounded-full shadow-sm mb-4 border-2 border-green-600/30")}
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{countyAttorney.name}</h3>
                  <p className="text-green-700 font-semibold tracking-wide uppercase text-xs mb-3">{countyAttorney.role}</p>
                  <p className="text-gray-600 text-xs">{countyAttorney.profile || 'Principal Legal Adviser to the County Government.'}</p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* CECMs */}
        <section className="mb-20">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 border-b border-gray-200 pb-3">County Executive Committee Members (CECMs)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cecms.map(cecm => {
              const deptName = getDepartmentName(cecm.departmentId);
              return (
                <div key={cecm.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden p-6 flex flex-col items-center text-center hover:shadow-md transition-shadow">
                  {renderAvatar(cecm.imagePlaceholder, cecm.name, "w-28 h-28 object-cover rounded-full shadow-sm mb-4 border-2 border-green-500/20")}
                  <h3 className="text-lg font-bold text-gray-900 mb-1">{cecm.name}</h3>
                  <p className="text-green-700 font-medium text-sm mb-2">{cecm.role}</p>
                  {deptName && (
                    <span className="inline-block bg-green-50 text-green-800 text-xs px-2.5 py-1 rounded-full font-medium mb-3">
                      {deptName}
                    </span>
                  )}
                  {cecm.profile && (
                    <p className="text-gray-500 text-xs mt-1 line-clamp-3 leading-relaxed">{cecm.profile}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* CCOs */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-8 border-b border-gray-200 pb-3">Chief Officers (CCOs)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ccos.map(cco => {
              const deptName = getDepartmentName(cco.departmentId);
              return (
                <div key={cco.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-start space-x-4">
                  {renderAvatar(cco.imagePlaceholder, cco.name, "w-16 h-16 object-cover rounded-full shadow-sm shrink-0 border border-gray-200 mb-0")}
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 text-sm">{cco.name}</h3>
                    <p className="text-green-700 font-medium text-xs mt-0.5">{cco.role}</p>
                    {deptName && (
                      <span className="inline-block text-[11px] text-gray-500 font-medium mt-1">
                        Dept: {deptName}
                      </span>
                    )}
                    {cco.profile && (
                      <p className="text-gray-500 text-xs mt-1.5 line-clamp-2">{cco.profile}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
