import React, { createContext, useContext, useState, ReactNode } from 'react';
import { AlertTriangle, Archive, Trash2, X } from 'lucide-react';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'archive' | 'delete' | 'warning';
}

interface ConfirmContextType {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    options: ConfirmOptions;
    resolve: (value: boolean) => void;
  } | null>(null);

  const confirm = (options: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setModalState({
        isOpen: true,
        options,
        resolve,
      });
    });
  };

  const handleConfirm = () => {
    if (modalState) {
      modalState.resolve(true);
      setModalState(null);
    }
  };

  const handleCancel = () => {
    if (modalState) {
      modalState.resolve(false);
      setModalState(null);
    }
  };

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {modalState?.isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
          onClick={handleCancel}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden transform transition-all border border-gray-100 animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className={`p-6 pb-4 flex items-start justify-between ${
              modalState.options.type === 'archive' 
                ? 'bg-amber-50/80 border-b border-amber-100' 
                : 'bg-red-50/80 border-b border-red-100'
            }`}>
              <div className="flex items-center space-x-3">
                <div className={`p-2.5 rounded-xl ${
                  modalState.options.type === 'archive' 
                    ? 'bg-amber-100 text-amber-800' 
                    : 'bg-red-100 text-red-700'
                }`}>
                  {modalState.options.type === 'archive' ? (
                    <Archive className="w-6 h-6" />
                  ) : modalState.options.type === 'warning' ? (
                    <AlertTriangle className="w-6 h-6" />
                  ) : (
                    <Trash2 className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 leading-snug">
                    {modalState.options.title}
                  </h3>
                  <span className={`text-[11px] font-extrabold uppercase tracking-wider ${
                    modalState.options.type === 'archive' ? 'text-amber-700' : 'text-red-700'
                  }`}>
                    {modalState.options.type === 'archive' ? 'Archive Request' : 'Confirmation Required'}
                  </span>
                </div>
              </div>
              <button
                onClick={handleCancel}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              <p className="text-sm text-gray-700 leading-relaxed font-medium">
                {modalState.options.message}
              </p>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 flex items-center justify-end space-x-3 border-t border-gray-100">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 bg-white hover:bg-gray-100 text-gray-700 font-bold text-xs rounded-xl border border-gray-200 transition-all shadow-xs cursor-pointer"
              >
                {modalState.options.cancelText || 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className={`px-4 py-2 text-white font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer ${
                  modalState.options.type === 'archive'
                    ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-200'
                    : 'bg-red-600 hover:bg-red-700 shadow-red-200'
                }`}
              >
                {modalState.options.confirmText || (modalState.options.type === 'archive' ? 'Confirm Archive' : 'Confirm Delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error('useConfirm must be used within a ConfirmProvider');
  }
  return context;
}
