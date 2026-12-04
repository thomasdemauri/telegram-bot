export type BlockedReason = "outside-telegram" | "missing-data";

const REASON_TEXT: Record<BlockedReason, string> = {
    "outside-telegram": "Página aberta fora do Telegram.",
    "missing-data": "Os dados do formulário não chegaram. Gere um novo botão com /lancamento.",
};

interface BlockedScreenProps {
    reason: BlockedReason;
}

/** Shown when the page is opened outside the bot (no Telegram or no data in the URL). */
export function BlockedScreen({ reason }: BlockedScreenProps) {
    return (
        <main className="flex min-h-dvh items-center justify-center p-8 text-center">
            <div className="max-w-xs">
                <p className="text-lg font-semibold">Abra pelo bot</p>
                <p className="mt-2 text-muted">
                    Este formulário só funciona pelo comando /lancamento no Telegram.
                </p>
                <p className="mt-4 text-xs text-muted/80">{REASON_TEXT[reason]}</p>
            </div>
        </main>
    );
}
