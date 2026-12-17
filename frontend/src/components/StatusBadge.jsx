import { Bookmark, CheckCircle2, PlayCircle } from 'lucide-react';

const STATUS_CONFIG = {
  PLANNED: {
    label: 'Planned',
    classes: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    Icon: Bookmark,
  },
  WATCHING: {
    label: 'Watching',
    classes: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    Icon: PlayCircle,
  },
  WATCHED: {
    label: 'Watched',
    classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    Icon: CheckCircle2,
  },
};

export default function StatusBadge({ status, size = 'sm' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.PLANNED;
  const { Icon } = config;
  const sizeClasses = size === 'md' ? 'px-3 py-1 text-xs gap-1.5' : 'px-2.5 py-0.5 text-xs gap-1';

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${config.classes} ${sizeClasses}`}
    >
      <Icon className={size === 'md' ? 'w-3.5 h-3.5' : 'w-3 h-3'} aria-hidden="true" />
      {config.label}
    </span>
  );
}
