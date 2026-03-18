export default function RiskBadge({ level }) {
    const styles = {
        Critical: 'bg-red-100 text-red-700 border border-red-200',
        Low: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
    };
    const dots = {
        Critical: 'bg-red-500',
        Low: 'bg-emerald-500',
    };

    const style = styles[level] || 'bg-slate-100 text-slate-600 border border-slate-200';
    const dot = dots[level] || 'bg-slate-400';

    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${style}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${dot}`}></span>
            {level || 'Unknown'}
        </span>
    );
}
