import React from 'react';

interface SaveButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  label: string;
}

export function SaveButton({ loading = false, label, className = '', disabled, ...props }: SaveButtonProps) {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-bold transition duration-150 ease-in-out ${loading ? 'opacity-70 cursor-not-allowed' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <span className="loader h-4 w-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
          <span>Saving…</span>
        </>
      ) : (
        label
      )}
    </button>
  );
}
