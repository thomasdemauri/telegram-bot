import { Composer } from "grammy";

const HELP_TEXT = [
    "Olá! Comandos disponíveis:",
    "",
    "/lancamento — registrar entrada ou movimentação de peças",
    "/estoque — ver peças pendentes em cada etapa",
    "/metricas — produção da semana, 15 dias ou mês",
].join("\n");

export const startCommand = new Composer();

startCommand.command(["start", "ajuda"], (ctx) => ctx.reply(HELP_TEXT));
