import { Composer, Keyboard } from "grammy";
import { buildLaunchFormData, buildLaunchFormUrl } from "../../services/launch-form-service.ts";

export const launchCommand = new Composer();

/**
 * Sends a reply-keyboard button that opens the Mini App with all form data in the URL hash.
 * It must be a reply keyboard (not inline): only then can the app use `sendData`
 * to answer through Telegram, without calling any server.
 */
launchCommand.chatType("private").command("lancamento", async (ctx) => {
    const formData = await buildLaunchFormData(ctx.from.id);
    const formUrl = buildLaunchFormUrl(formData);

    const keyboard = new Keyboard()
        .webApp("📦 Abrir lançamento", formUrl)
        .resized()
        .oneTime();

    await ctx.reply("Toque no botão abaixo para abrir o formulário de lançamento.", {
        reply_markup: keyboard,
    });
});
