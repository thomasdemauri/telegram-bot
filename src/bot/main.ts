import { Bot } from "grammy";
import { Environment } from "../config/env.ts";
import { launchCommand } from "./commands/launch-command.ts";
import { metricsCommand } from "./commands/metrics-command.ts";
import { startCommand } from "./commands/start-command.ts";
import { stockCommand } from "./commands/stock-command.ts";
import { launchSubmissionHandler } from "./handlers/launch-submission-handler.ts";
import { whitelistMiddleware } from "./middlewares/whitelist.ts";

const bot = new Bot(Environment.TELEGRAM_API_TOKEN);

// Must come first: everything below only runs for whitelisted users.
bot.use(whitelistMiddleware);

bot.use(startCommand);
bot.use(stockCommand);
bot.use(metricsCommand);
bot.use(launchCommand);
bot.use(launchSubmissionHandler);

bot.catch(async ({ ctx, error }) => {
    console.error(`Error while handling update ${ctx.update.update_id}:`, error);
    await ctx.reply("⚠️ Ocorreu um erro inesperado. Tente novamente.").catch(() => {});
});

bot.start();
