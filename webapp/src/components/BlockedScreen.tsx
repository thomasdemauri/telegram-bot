/** Shown when the page is opened outside the bot (no Telegram or no data in the URL). */
export function BlockedScreen() {
    return (
        <main className="flex min-h-dvh items-center justify-center p-8 text-center">
            <div className="max-w-xs">
                <p className="text-lg font-semibold">Abra pelo bot</p>
                <p className="mt-2 text-muted">
                    Este formulário só funciona pelo comando /lancamento no Telegram.
                </p>
            </div>
        </main>
    );
}
