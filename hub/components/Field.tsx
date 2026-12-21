/** ラベル付きの入力欄。必須は「必須」の文字を出す（色だけにしない） */
export function Field({
  label,
  name,
  defaultValue,
  required,
  type = "text",
  error,
  placeholder,
  wide,
  hint,
  inputMode,
  autoComplete,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
  type?: string;
  error?: string;
  placeholder?: string;
  wide?: boolean;
  hint?: string;
  inputMode?: "text" | "tel" | "email" | "numeric";
  autoComplete?: string;
}) {
  const id = `f-${name}`;
  return (
    <div className={`field${wide ? " wide" : ""}`}>
      <label htmlFor={id}>
        {label}
        {required && <span className="req">必須</span>}
      </label>
      {type === "textarea" ? (
        <textarea id={id} name={name} defaultValue={defaultValue} placeholder={placeholder} aria-invalid={!!error} />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          defaultValue={defaultValue}
          placeholder={placeholder}
          aria-invalid={!!error}
          inputMode={inputMode}
          autoComplete={autoComplete ?? "off"}
        />
      )}
      {hint && <span className="muted">{hint}</span>}
      {error && <span className="badge badge-danger" role="alert">{error}</span>}
    </div>
  );
}

export function Select({
  label,
  name,
  options,
  defaultValue,
  required,
  error,
}: {
  label: string;
  name: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  required?: boolean;
  error?: string;
}) {
  const id = `f-${name}`;
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {required && <span className="req">必須</span>}
      </label>
      <select id={id} name={name} defaultValue={defaultValue}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <span className="badge badge-danger" role="alert">{error}</span>}
    </div>
  );
}
