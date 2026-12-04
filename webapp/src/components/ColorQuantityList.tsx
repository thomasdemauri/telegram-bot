import type { ColorLine } from "../launch/launch-form";
import { ColorQuantityRow } from "./ColorQuantityRow";

interface ColorQuantityListProps {
    lines: ColorLine[];
    onQuantityChange: (colorId: number, input: string) => void;
    onDefectsChange: (colorId: number, input: string) => void;
}

export function ColorQuantityList({ lines, onQuantityChange, onDefectsChange }: ColorQuantityListProps) {
    if (lines.length === 0) {
        return (
            <p className="rounded-lg border border-dashed border-line px-4 py-8 text-center text-muted">
                Nenhuma peça pendente nesta etapa.
            </p>
        );
    }

    return (
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface px-4">
            {lines.map((line) => (
                <ColorQuantityRow
                    key={line.color.id}
                    line={line}
                    onQuantityChange={(input) => onQuantityChange(line.color.id, input)}
                    onDefectsChange={(input) => onDefectsChange(line.color.id, input)}
                />
            ))}
        </ul>
    );
}
