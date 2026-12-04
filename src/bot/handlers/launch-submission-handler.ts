import { Composer } from "grammy";
import { LaunchError } from "../../domain/errors.ts";
import { registerLaunch } from "../../services/launch-service.ts";
import { formatLaunchReceipt } from "../formatters/launch-receipt.ts";

const REMOVE_KEYBOARD = { remove_keyboard: true } as const;

export const launchSubmissionHandler = new Composer();

/** Receives what the Mini App sent with `Telegram.WebApp.sendData(...)`. */
launchSubmissionHandler.on("message:web_app_data", async (ctx) => {
    try {
        const receipt = await registerLaunch(ctx.message.web_app_data.data, ctx.from.id);
        await ctx.reply(formatLaunchReceipt(receipt), { reply_markup: REMOVE_KEYBOARD });
    } catch (error) {
        if (!(error instanceof LaunchError)) {
            throw error;
        }

        await ctx.reply(`❌ ${error.message}\n\nNada foi registrado. Use /lancamento para tentar de novo.`, {
            reply_markup: REMOVE_KEYBOARD,
        });
    }
});
