import { Link } from 'react-router-dom';

export default function EmptyState({ icon: Icon, title, description, actionLabel, actionTo }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-espresso/15 bg-white/60 px-6 py-16 text-center dark:border-cream/15 dark:bg-forest-900/50">
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-forest/10 text-forest dark:bg-gold/15 dark:text-gold">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="font-serif text-2xl font-medium text-espresso dark:text-cream">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm text-espresso/65 dark:text-cream/70">{description}</p>
      )}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary mt-6">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
