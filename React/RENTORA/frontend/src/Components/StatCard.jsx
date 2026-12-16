import React from 'react';

export default function StatCard({ icon: Icon, label, value, accent = 'emerald' }) {
  const badgeStyle =
    accent === 'navy'
      ? 'bg-navy-900 text-white'
      : accent === 'amber'
        ? 'bg-amber-50 text-amber-600'
        : 'bg-emerald-50 text-emerald-600';

  return (
    <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${badgeStyle}`}>
        {Icon && <Icon className="w-6 h-6" />}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-navy-500">{label}</p>
        <p className="text-2xl font-extrabold text-navy-900 mt-0.5">{value}</p>
      </div>
    </div>
  );
}
