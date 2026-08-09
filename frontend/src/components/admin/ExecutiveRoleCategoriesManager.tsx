import React, { useState } from 'react';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  RotateCcw, 
  X, 
  Tag, 
  Layers, 
  Search, 
  Check, 
  Hash, 
  AlertCircle,
  Users
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useConfirm } from '../../context/ConfirmContext';
import { ExecutiveRoleCategory } from '../../types';

export const ExecutiveRoleCategoriesManager: React.FC<{ onNavigateToLeadership?: () => void }> = ({ onNavigateToLeadership }) => {
  const { 
    executiveRoleCategories, 
    allExecutiveRoleCategories, 
    saveExecutiveRoleCategory, 
    deleteExecutiveRoleCategory, 
    restoreExecutiveRoleCategory, 
    hardDeleteExecutiveRoleCategory,
    officials,
    allOfficials,
    currentUser,
    addAuditLog
  } = useData();

  const { confirm } = useConfirm();

  const [activeSubTab, setActiveSubTab] = useState<'active' | 'trash'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingCategory, setEditingCategory] = useState<Partial<ExecutiveRoleCategory> | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Filter categories
  const displayedCategories = (activeSubTab === 'active' 
    ? executiveRoleCategories 
    : allExecutiveRoleCategories.filter(c => c.deleted)
  ).filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase()))
  ).sort((a, b) => (a.orderIndex || 99) - (b.orderIndex || 99));

  // Count officials assigned to category code or name
  const getOfficialCountForCategory = (code: string, name: string) => {
    return allOfficials.filter(o => !o.deleted && (
      o.type === code || 
      o.type === name || 
      o.role.toLowerCase().includes(code.toLowerCase()) ||
      o.role.toLowerCase().includes(name.toLowerCase())
    )).length;
  };

  const handleOpenNew = () => {
    const nextOrder = (allExecutiveRoleCategories.length + 1);
    setEditingCategory({
      id: '',
      name: '',
      code: '',
      description: '',
      orderIndex: nextOrder
    });
  };

  const handleOpenEdit = (category: ExecutiveRoleCategory) => {
    setEditingCategory({ ...category });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editingCategory.name || !editingCategory.name.trim()) {
      alert('Please provide a category name.');
      return;
    }

    const categoryId = editingCategory.id || `cat-${Date.now()}`;
    const code = editingCategory.code && editingCategory.code.trim() 
      ? editingCategory.code.trim() 
      : editingCategory.name.trim().replace(/[^a-zA-Z0-9]/g, '_').toUpperCase();

    const categoryToSave: ExecutiveRoleCategory = {
      id: categoryId,
      name: editingCategory.name.trim(),
      code: code,
      description: editingCategory.description?.trim() || '',
      orderIndex: Number(editingCategory.orderIndex) || 1,
      deleted: false
    };

    const isEdit = !!editingCategory.id;
    saveExecutiveRoleCategory(categoryToSave);

    addAuditLog({
      action: isEdit ? 'UPDATE_ROLE_CATEGORY' : 'CREATE_ROLE_CATEGORY',
      module: 'Administration',
      details: `${isEdit ? 'Updated' : 'Created'} executive role category: "${categoryToSave.name}" [Code: ${categoryToSave.code}]`
    });

    showToast(`Executive Role Category "${categoryToSave.name}" saved successfully.`);
    setEditingCategory(null);
  };

  const handleSoftDelete = async (category: ExecutiveRoleCategory) => {
    const assignedCount = getOfficialCountForCategory(category.code, category.name);
    const warningMsg = assignedCount > 0 
      ? `Warning: There are currently ${assignedCount} active official(s) associated with this category.\n\nAre you sure you want to move "${category.name}" to the Trash Bin?`
      : `Are you sure you want to soft delete the executive role category "${category.name}"?`;

    const confirmed = await confirm({
      title: 'Move Role Category to Trash?',
      message: warningMsg,
      confirmText: 'Move to Trash Bin',
      cancelText: 'Cancel',
      variant: 'danger'
    });

    if (confirmed) {
      deleteExecutiveRoleCategory(category.id);
      addAuditLog({
        action: 'SOFT_DELETE_ROLE_CATEGORY',
        module: 'Administration',
        details: `Soft-deleted executive role category: "${category.name}" [Code: ${category.code}]`
      });
      showToast(`Category "${category.name}" moved to Trash Bin.`);
    }
  };

  const handleRestore = (category: ExecutiveRoleCategory) => {
    restoreExecutiveRoleCategory(category.id);
    addAuditLog({
      action: 'RESTORE_ROLE_CATEGORY',
      module: 'Administration',
      details: `Restored executive role category: "${category.name}" from Trash Bin`
    });
    showToast(`Category "${category.name}" restored successfully.`);
  };

  const handleHardDelete = async (category: ExecutiveRoleCategory) => {
    const confirmed = await confirm({
      title: 'Permanently Delete Category?',
      message: `PERMANENT ACTION: This will permanently delete "${category.name}" from the system database. This cannot be undone.`,
      confirmText: 'Permanently Delete',
      cancelText: 'Cancel',
      variant: 'danger'
    });

    if (confirmed) {
      hardDeleteExecutiveRoleCategory(category.id);
      addAuditLog({
        action: 'HARD_DELETE_ROLE_CATEGORY',
        module: 'Administration',
        details: `Permanently deleted executive role category: "${category.name}"`
      });
      showToast(`Category "${category.name}" permanently deleted.`);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center space-x-3 text-xs font-bold animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="p-5 sm:p-6 bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white border-b border-emerald-800/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-black uppercase tracking-wider mb-1">
              <Layers className="w-4 h-4" />
              <span>County Executive Hierarchy Configuration</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">Categories of Executive Roles</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Create, customize, edit, and manage structural leadership categories (e.g., Governor, CECM, CCO, Advisers) assigned to County Executive Officers.
            </p>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            {onNavigateToLeadership && (
              <button
                onClick={onNavigateToLeadership}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700 inline-flex items-center"
              >
                <Users className="w-4 h-4 mr-1.5 text-emerald-400" />
                View Leadership Profiles
              </button>
            )}

            <button
              onClick={handleOpenNew}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-extrabold shadow-md hover:shadow-lg transition-all inline-flex items-center border border-emerald-400/30"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Create Role Category
            </button>
          </div>
        </div>
      </div>

      {/* Sub-navigation & Search bar */}
      <div className="p-4 bg-slate-50 border-b border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <button
            onClick={() => setActiveSubTab('active')}
            className={`px-4 py-2 rounded-xl font-extrabold transition-all inline-flex items-center ${
              activeSubTab === 'active'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Tag className="w-3.5 h-3.5 mr-1.5 text-emerald-300" />
            Active Role Categories ({executiveRoleCategories.length})
          </button>

          <button
            onClick={() => setActiveSubTab('trash')}
            className={`px-4 py-2 rounded-xl font-extrabold transition-all inline-flex items-center ${
              activeSubTab === 'trash'
                ? 'bg-red-800 text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5 mr-1.5 text-red-400" />
            Trash Bin / Soft-Deleted ({allExecutiveRoleCategories.filter(c => c.deleted).length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search category code or name..."
            className="w-full pl-9 pr-3 py-1.5 bg-white border border-gray-300 rounded-xl text-xs outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
        </div>
      </div>

      {/* Categories List View */}
      <div className="p-5 sm:p-6">
        {displayedCategories.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
            <Layers className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-gray-700">No Executive Role Categories Found</h3>
            <p className="text-xs text-gray-400 mt-1">
              {activeSubTab === 'active' 
                ? 'Click "Create Role Category" above to add new executive classifications.' 
                : 'The Trash Bin is currently empty.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedCategories.map(cat => {
              const assignedCount = getOfficialCountForCategory(cat.code, cat.name);
              return (
                <div 
                  key={cat.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    cat.deleted 
                      ? 'bg-red-50/40 border-red-200 opacity-80' 
                      : 'bg-white border-gray-200 hover:border-emerald-300 hover:shadow-md'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-xs shrink-0">
                          #{cat.orderIndex || 0}
                        </span>
                        <h3 className="font-extrabold text-gray-900 text-sm">{cat.name}</h3>
                      </div>

                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-md font-mono font-bold text-[10px] shrink-0 uppercase">
                        {cat.code}
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 line-clamp-2 min-h-[2.5rem] mb-3">
                      {cat.description || 'No specific mandate description provided for this category.'}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-gray-500 pt-2 border-t border-gray-100">
                      <span className="inline-flex items-center font-bold text-emerald-700">
                        <Users className="w-3.5 h-3.5 mr-1" />
                        {assignedCount} Assigned Official{assignedCount === 1 ? '' : 's'}
                      </span>

                      {cat.deleted && cat.deletedAt && (
                        <span className="text-red-600 font-bold text-[10px]">
                          Deleted by {cat.deletedBy || 'Admin'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-end space-x-2">
                    {!cat.deleted ? (
                      <>
                        <button
                          onClick={() => handleOpenEdit(cat)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-all inline-flex items-center"
                        >
                          <Edit3 className="w-3.5 h-3.5 mr-1 text-slate-600" /> Edit
                        </button>

                        <button
                          onClick={() => handleSoftDelete(cat)}
                          className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-xs font-bold transition-all inline-flex items-center border border-red-200"
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1 text-red-600" /> Soft Delete
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleRestore(cat)}
                          className="px-2.5 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg text-xs font-bold transition-all inline-flex items-center border border-emerald-300"
                        >
                          <RotateCcw className="w-3.5 h-3.5 mr-1" /> Restore
                        </button>

                        {currentUser.role === 'Super Admin' && (
                          <button
                            onClick={() => handleHardDelete(cat)}
                            className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-all inline-flex items-center shadow-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1" /> Purge
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit / Create Modal Form */}
      {editingCategory !== null && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-5 bg-gradient-to-r from-slate-900 to-emerald-950 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Tag className="w-5 h-5 text-emerald-400" />
                <h3 className="font-extrabold text-base">
                  {editingCategory.id ? 'Edit Executive Role Category' : 'Create Executive Role Category'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-extrabold text-gray-800 mb-1">Category Title / Display Name *</label>
                <input
                  type="text"
                  required
                  value={editingCategory.name || ''}
                  onChange={e => {
                    const nameVal = e.target.value;
                    const autoCode = nameVal.trim().replace(/[^a-zA-Z0-9]/g, '_').toUpperCase();
                    setEditingCategory({ 
                      ...editingCategory, 
                      name: nameVal, 
                      code: editingCategory.id ? editingCategory.code : autoCode 
                    });
                  }}
                  placeholder="e.g. County Executive Committee Member (CECM)"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-extrabold text-gray-800 mb-1">
                    System Identification Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCategory.code || ''}
                    onChange={e => setEditingCategory({ ...editingCategory, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. CECM"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-xs font-mono font-bold text-emerald-800 uppercase outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 bg-slate-50"
                  />
                  <span className="text-[10px] text-gray-400 mt-0.5 block">Unique code stored in database</span>
                </div>

                <div>
                  <label className="block font-extrabold text-gray-800 mb-1">
                    Hierarchy Display Rank / Order *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editingCategory.orderIndex || 1}
                    onChange={e => setEditingCategory({ ...editingCategory, orderIndex: parseInt(e.target.value) || 1 })}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 bg-white"
                  />
                  <span className="text-[10px] text-gray-400 mt-0.5 block">Lower numbers display first</span>
                </div>
              </div>

              <div>
                <label className="block font-extrabold text-gray-800 mb-1">Description / Category Scope</label>
                <textarea
                  rows={3}
                  value={editingCategory.description || ''}
                  onChange={e => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  placeholder="Describe the mandate or officer ranks encompassed in this category..."
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-xs font-normal text-gray-800 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 bg-white resize-none"
                />
              </div>

              <div className="pt-3 border-t border-gray-200 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition-all"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-extrabold transition-all shadow-md hover:shadow-lg inline-flex items-center"
                >
                  <Check className="w-4 h-4 mr-1.5" />
                  {editingCategory.id ? 'Update Role Category' : 'Save New Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
