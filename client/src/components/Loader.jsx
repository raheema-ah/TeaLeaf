export default function Loader({ text = 'Brewing something special...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-forest/20 border-t-forest dark:border-gold/20 dark:border-t-gold" />
      <p className="text-sm text-espresso/65 dark:text-cream/70">{text}</p>
    </div>
  );
}
