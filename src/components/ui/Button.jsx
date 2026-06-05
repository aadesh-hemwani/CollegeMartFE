import './Button.css';

export default function Button({
  children, variant = 'primary', size, fullWidth, loading, className = '', ...props
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size && `btn-${size}`,
    fullWidth && 'btn-full',
    loading && 'btn-loading',
    className
  ].filter(Boolean).join(' ');

  return (
    <button className={classes} disabled={loading || props.disabled} {...props}>
      {children}
    </button>
  );
}
