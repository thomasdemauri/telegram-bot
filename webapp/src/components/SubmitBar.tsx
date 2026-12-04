interface SubmitBarProps {
    total: number;
    totalDefects: number;
    disabled: boolean;
    onSubmit: () => void;
}

export function SubmitBar({ total, totalDefects, disabled, onSubmit }: SubmitBarProps) {
    return (
        <footer className="sticky bottom-0 border-t border-line bg-paper/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
            <div className="flex items-center gap-4">
                <div className="flex-1">
                    <span className="block text-xs uppercase tracking-wider text-muted">Total</span>
                    <span className="text-xl font-semibold tabular-nums">{total} peças</span>
                    {totalDefects > 0 && (
                        <span className="block text-sm text-danger tabular-nums">{totalDefects} com defeito</span>
                    )}
                </div>
                <button
                    type="button"
                    onClick={onSubmit}
                    disabled={disabled}
                    className="rounded-lg bg-accent px-6 py-3 font-semibold text-accent-ink transition active:scale-[0.98] disabled:opacity-35"
                >
                    Enviar
                </button>
            </div>
        </footer>
    );
}
