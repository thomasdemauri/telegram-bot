import { Composer, GrammyError, InlineKeyboard } from "grammy";
import { isMetricsPeriod, METRICS_PERIODS } from "../../domain/metrics.ts";
import { getProductionMetrics } from "../../services/metrics-service.ts";
import { formatMetricsReport, METRICS_PROMPT, PERIOD_LABELS } from "../formatters/metrics-report.ts";

const CALLBACK_PREFIX = "metrics:";
const CALLBACK_PATTERN = new RegExp(`^${CALLBACK_PREFIX}(.+)$`);

export const metricsCommand = new Composer();

/** The buttons stay under the report, so the user can switch periods by editing the same message. */
function buildPeriodKeyboard(): InlineKeyboard {
    const keyboard = new InlineKeyboard();
    for (const period of METRICS_PERIODS) {
        keyboard.text(PERIOD_LABELS[period], `${CALLBACK_PREFIX}${period}`);
    }
    return keyboard;
}

metricsCommand.command("metricas", async (ctx) => {
    await ctx.reply(METRICS_PROMPT, { reply_markup: buildPeriodKeyboard() });
});

metricsCommand.callbackQuery(CALLBACK_PATTERN, async (ctx) => {
    const period = ctx.match[1];

    if (!isMetricsPeriod(period)) {
        await ctx.answerCallbackQuery({ text: "Período inválido." });
        return;
    }

    await ctx.answerCallbackQuery();

    const overview = await getProductionMetrics(period);
    await editIgnoringUnchanged(() =>
        ctx.editMessageText(formatMetricsReport(overview), { reply_markup: buildPeriodKeyboard() })
    );
});

/** Tapping the same period twice gives an identical text, which Telegram rejects as "message is not modified". */
async function editIgnoringUnchanged(edit: () => Promise<unknown>): Promise<void> {
    try {
        await edit();
    } catch (error) {
        const unchanged = error instanceof GrammyError && error.description.includes("message is not modified");
        if (!unchanged) throw error;
    }
}
