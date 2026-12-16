import React from 'react';

export function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="w-10 h-10 rounded-full border-[3px] border-navy-100 border-t-emerald-600 animate-spin" />
      {label && <p className="text-sm font-medium text-navy-600">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-white">
        {content}
      </div>
    );
  }
  return content;
}

export function PropertyCardSkeleton() {
  return (
    <div className="rounded-2xl border border-navy-100 bg-white overflow-hidden shadow-card animate-pulse">
      <div className="h-56 bg-navy-100/70" />
      <div className="p-5 space-y-3">
        <div className="h-5 w-1/3 bg-navy-100 rounded-md" />
        <div className="h-5 w-4/5 bg-navy-100 rounded-md" />
        <div className="h-4 w-2/3 bg-navy-100/80 rounded-md" />
        <div className="pt-3 border-t border-navy-50 flex justify-between">
          <div className="h-4 w-16 bg-navy-100 rounded" />
          <div className="h-4 w-16 bg-navy-100 rounded" />
          <div className="h-4 w-16 bg-navy-100 rounded" />
        </div>
      </div>
    </div>
  );
}
