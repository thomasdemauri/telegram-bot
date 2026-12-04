import type { Context, NextFunction } from "grammy";
import { Environment } from "../../config/env.ts";

/** Silently ignores every update from users outside the whitelist. */
export function whitelistMiddleware(ctx: Context, next: NextFunction): Promise<void> | void {
    const userId = ctx.from?.id;

    if (!userId || !Environment.WHITELIST.includes(userId)) {
        return;
    }

    return next();
}
