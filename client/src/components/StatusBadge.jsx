import React from 'react';
import {
  Clock,
  Eye,
  UserCheck,
  Activity,
  CheckCircle2,
  XCircle,
  Archive
} from 'lucide-react';

export default function StatusBadge({ status, size = 'sm' }) {
  const configs = {
    PENDING: {
      label: 'Pending Review',
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: Clock,
    },
    UNDER_REVIEW: {
      label: 'Under Review',
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: Eye,
    },
    ASSIGNED: {
      label: 'Assigned',
      bg: 'bg-purple-50 text-purple-700 border-purple-200',
      icon: UserCheck,
    },
    IN_PROGRESS: {
      label: 'In Progress',
      bg: 'bg-orange-50 text-orange-700 border-orange-200',
      icon: Activity,
    },
    RESOLVED: {
      label: 'Resolved',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: CheckCircle2,
    },
    CLOSED: {
      label: 'Closed',
      bg: 'bg-slate-100 text-slate-700 border-slate-200',
      icon: Archive,
    },
    REJECTED: {
      label: 'Rejected',
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: XCircle,
    },
  };

  const config = configs[status] || configs.PENDING;
  const Icon = config.icon;

  const sizeClasses =
    size === 'lg'
      ? 'px-3.5 py-1.5 text-xs'
      : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-bold border ${config.bg} ${sizeClasses}`}
    >
      <Icon className={size === 'lg' ? 'w-4 h-4' : 'w-3 h-3'} />
      <span>{config.label}</span>
    </span>
  );
}
