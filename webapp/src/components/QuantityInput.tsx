interface QuantityInputProps {
    id: string;
    label: string;
    value: string;
    invalid: boolean;
    tone?: "default" | "danger";
    onChange: (input: string) => void;
}

export function QuantityInput({ id, label, value, invalid, tone = "default", onChange }: QuantityInputProps) {
    const borderColor = invalid ? "border-danger" : "border-line";
    const focusColor = tone === "danger" ? "focus:border-danger" : "focus:border-accent";

    return (
        <div className="flex flex-col items-end gap-1">
            <label htmlFor={id} className={`text-[11px] uppercase tracking-wider ${tone === "danger" ? "text-danger" : "text-muted"}`}>
                {label}
            </label>
            <input
                id={id}
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="0"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                aria-invalid={invalid}
                className={`w-20 rounded-lg border bg-surface px-3 py-2 text-right text-base tabular-nums outline-none placeholder:text-muted/60 ${borderColor} ${focusColor}`}
            />
        </div>
    );
}
