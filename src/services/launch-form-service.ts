import { Environment } from "../config/env.ts";
import type { Color, Stage } from "../domain/catalog.ts";
import type { StockBalance } from "../domain/stock.ts";
import { encodeBase64Url } from "../shared/base64url.ts";
import { getStockOverview } from "./stock-service.ts";

/**
 * Everything the Mini App needs to render the launch form.
 * Sent in the URL hash, so the app never has to call any server.
 */
export interface LaunchFormData {
    userId: number;
    stages: Stage[];
    colors: Color[];
    stock: StockBalance[];
}

export async function buildLaunchFormData(userId: number): Promise<LaunchFormData> {
    const { catalog, balances } = await getStockOverview();

    return {
        userId,
        stages: catalog.stages,
        colors: catalog.colors,
        stock: balances,
    };
}

/** The hash ("#...") is never sent to the web server, so GitHub Pages doesn't see the data. */
export function buildLaunchFormUrl(formData: LaunchFormData): string {
    const hash = encodeBase64Url(JSON.stringify(formData));
    return `${Environment.WEBAPP_URL}#${hash}`;
}
