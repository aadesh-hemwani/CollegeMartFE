import './Chip.css';

export default function Chip({ children, active, icon, onClick, className = '' }) {
  return (
    <button
      className={`chip ${active ? 'chip-active' : ''} ${className}`}
      onClick={onClick}
      type="button"
    >
      {icon && <span className="chip-icon">{icon}</span>}
      {children}
    </button>
  );
}
