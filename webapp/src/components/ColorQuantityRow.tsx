import type { ColorLine } from "../launch/launch-form";

interface ColorQuantityRowProps {
    line: ColorLine;
    onChange: (input: string) => void;
}

export function ColorQuantityRow({ line, onChange }: ColorQuantityRowProps) {
    const { color, available, input, error } = line;
    const inputId = `quantity-${color.id}`;

    return (
        <li className="flex items-center justify-between gap-4 py-3">
            <label htmlFor={inputId} className="min-w-0">
                <span className="block truncate font-medium">{color.name}</span>
                {available !== null && (
                    <span className="text-sm text-muted tabular-nums">{available} disponíveis</span>
                )}
            </label>

            <div className="flex flex-col items-end gap-1">
                <input
                    id={inputId}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    placeholder="0"
                    value={input}
                    onChange={(event) => onChange(event.target.value)}
                    aria-invalid={error !== null}
                    className={`w-24 rounded-lg border bg-surface px-3 py-2 text-right text-base tabular-nums outline-none placeholder:text-muted/60 focus:border-accent ${
                        error ? "border-danger" : "border-line"
                    }`}
                />
                {error && <span className="text-xs text-danger">{error}</span>}
            </div>
        </li>
    );
}
