import './Input.css';

export default function Input({
  label, error, prefix, type = 'text', className = '', ...props
}) {
  const isTextarea = type === 'textarea';
  const Tag = isTextarea ? 'textarea' : 'input';

  return (
    <div className={`input-group ${error ? 'input-error' : ''} ${className}`}>
      {label && <label className="input-label">{label}</label>}
      <div className={prefix ? 'input-with-prefix' : ''}>
        {prefix && <span className="input-prefix">{prefix}</span>}
        <Tag className="input-field" type={isTextarea ? undefined : type} {...props} />
      </div>
      {error && <span className="input-error-text">{error}</span>}
    </div>
  );
}
