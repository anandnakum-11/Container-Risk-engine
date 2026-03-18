export default function StatCard({ label, value, sub, icon: Icon, color }) {
    const colorMap = {
        blue: { bg: 'bg-blue-50', icon: 'bg-blue-600', text: 'text-blue-600', border: 'border-blue-100' },
        red: { bg: 'bg-red-50', icon: 'bg-red-500', text: 'text-red-600', border: 'border-red-100' },
        green: { bg: 'bg-emerald-50', icon: 'bg-emerald-500', text: 'text-emerald-600', border: 'border-emerald-100' },
        orange: { bg: 'bg-orange-50', icon: 'bg-orange-500', text: 'text-orange-600', border: 'border-orange-100' },
    };
    const c = colorMap[color] || colorMap.blue;

    return (
        <div className={`bg-white rounded-2xl p-6 shadow-sm border ${c.border} hover:shadow-md transition-shadow duration-200`}>
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-slate-500 text-sm font-medium mb-1">{label}</p>
                    <p className="text-3xl font-bold text-slate-800">{value ?? '—'}</p>
                    {sub && <p className={`text-xs font-medium mt-1 ${c.text}`}>{sub}</p>}
                </div>
                <div className={`w-11 h-11 rounded-xl ${c.icon} flex items-center justify-center shadow-sm`}>
                    <Icon size={20} className="text-white" />
                </div>
            </div>
        </div>
    );
}
