interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function InputBox({ value, onChange }: Props) {
  const count = Array.from(value).length;
  return (
    <section className="panel">
      <div className="panel__head">
        <label className="panel__title" htmlFor="input-text">
          Input
        </label>
        <span className="panel__hint">{count.toLocaleString('id-ID')} karakter</span>
      </div>
      <textarea
        id="input-text"
        className="input input--mono"
        rows={3}
        value={value}
        placeholder="Tempel teks yang ingin diproses di sini"
        spellCheck={false}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
      />
    </section>
  );
}
