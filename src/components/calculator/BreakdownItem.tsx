interface BreakdownItemProps {
  label: string;
  value: number;
  icon?: React.ReactNode;
  isHighlight?: boolean;
  isTotal?: boolean;
  subtitle?: string;
  currency?: string;
}

const BreakdownItem = ({ label, value, icon, isHighlight, isTotal, subtitle, currency = "$" }: BreakdownItemProps) => (
  <div 
    className={`flex items-center justify-between py-3 px-4 rounded-lg transition-all duration-200 ${
      isTotal 
        ? 'result-gradient text-accent-foreground font-bold text-lg mt-2' 
        : isHighlight 
          ? 'bg-accent/10 text-foreground' 
          : 'text-foreground'
    }`}
  >
    <div className="flex items-center gap-3">
      {icon && <span className={isTotal ? 'text-accent-foreground' : 'text-accent'}>{icon}</span>}
      <div>
        <span className={isTotal ? 'text-base' : 'text-sm font-medium'}>{label}</span>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
    </div>
    <span className={`font-mono animate-number ${isTotal ? 'text-xl' : 'text-base font-semibold'}`}>
      {currency}{value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </span>
  </div>
);

export default BreakdownItem;
