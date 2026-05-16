const Badge = ({ children, className = '' }) => <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>{children}</span>;

export default Badge;
