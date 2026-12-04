import { Composer } from "grammy";
import { getStockOverview } from "../../services/stock-service.ts";
import { formatStockReport } from "../formatters/stock-report.ts";

export const stockCommand = new Composer();

stockCommand.command("estoque", async (ctx) => {
    const overview = await getStockOverview();
    await ctx.reply(formatStockReport(overview));
});
