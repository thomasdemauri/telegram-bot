import type { ColorLine } from "../launch/launch-form";
import { QuantityInput } from "./QuantityInput";

interface ColorQuantityRowProps {
    line: ColorLine;
    onQuantityChange: (input: string) => void;
    onDefectsChange: (input: string) => void;
}

/** Defects only make sense when pieces leave a stage (there is an `available` limit). */
export function ColorQuantityRow({ line, onQuantityChange, onDefectsChange }: ColorQuantityRowProps) {
    const { color, available, quantityInput, defectInput, error } = line;
    const leavingStage = available !== null;
    const invalid = error !== null;

    return (
        <li className="py-3">
            <div className="flex items-end justify-between gap-4">
                <div className="min-w-0 pb-2">
                    <span className="block truncate font-medium">{color.name}</span>
                    {leavingStage && (
                        <span className="text-sm text-muted tabular-nums">{available} disponíveis</span>
                    )}
                </div>

                <div className="flex gap-2">
                    <QuantityInput
                        id={`quantity-${color.id}`}
                        label={leavingStage ? "Bons" : "Peças"}
                        value={quantityInput}
                        invalid={invalid}
                        onChange={onQuantityChange}
                    />
                    {leavingStage && (
                        <QuantityInput
                            id={`defects-${color.id}`}
                            label="Defeito"
                            tone="danger"
                            value={defectInput}
                            invalid={invalid}
                            onChange={onDefectsChange}
                        />
                    )}
                </div>
            </div>

            {error && <p className="mt-1 text-right text-xs text-danger">{error}</p>}
        </li>
    );
}
