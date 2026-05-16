export default function StatCard({ label, value, icon: Icon, accent = 'brand' }) {
  const accents = {
    brand: 'from-brand-600/20 to-brand-600/5 text-brand-300',
    rose: 'from-rose-600/20 to-rose-600/5 text-rose-300',
    amber: 'from-amber-600/20 to-amber-600/5 text-amber-300',
    emerald: 'from-emerald-600/20 to-emerald-600/5 text-emerald-300',
  };

  return (
    <div className={`glass rounded-2xl p-5 bg-gradient-to-br ${accents[accent]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted">{label}</p>
          <p className="mt-1 text-3xl font-bold text-white">{value}</p>
        </div>
        {Icon && (
          <div className="rounded-xl bg-white/5 p-2.5">
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
