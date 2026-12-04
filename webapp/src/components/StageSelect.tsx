import type { Stage } from "../launch/types";

/** Value used in the <select> for "new entry" (fromStageId = null). */
const NEW_ENTRY_VALUE = "";

interface StageSelectProps {
    label: string;
    stages: Stage[];
    value: number | null;
    onChange: (stageId: number | null) => void;
    /** When set, adds a first option meaning "no origin" (new cutting). */
    newEntryLabel?: string;
}

export function StageSelect({ label, stages, value, onChange, newEntryLabel }: StageSelectProps) {
    function handleChange(raw: string): void {
        onChange(raw === NEW_ENTRY_VALUE ? null : Number(raw));
    }

    return (
        <label className="flex flex-1 flex-col gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wider text-muted">{label}</span>
            <div className="relative">
                <select
                    className="w-full appearance-none rounded-lg border border-line bg-surface py-2.5 pr-8 pl-3 text-base font-medium outline-none focus:border-accent"
                    value={value ?? NEW_ENTRY_VALUE}
                    onChange={(event) => handleChange(event.target.value)}
                >
                    {newEntryLabel && <option value={NEW_ENTRY_VALUE}>{newEntryLabel}</option>}
                    {stages.map((stage) => (
                        <option key={stage.id} value={stage.id}>{stage.name}</option>
                    ))}
                </select>
                <Chevron />
            </div>
        </label>
    );
}

function Chevron() {
    return (
        <svg
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
        >
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    );
}
