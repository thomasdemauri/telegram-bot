import type { Catalog } from "../domain/catalog.ts";
import type { StockBalance } from "../domain/stock.ts";
import { findStockBalances } from "../infrastructure/repositories/stock-repository.ts";
import { loadCatalog } from "./catalog-service.ts";

export interface StockOverview {
    catalog: Catalog;
    balances: StockBalance[];
}

export async function getStockOverview(): Promise<StockOverview> {
    const [catalog, balances] = await Promise.all([
        loadCatalog(),
        findStockBalances(),
    ]);

    return { catalog, balances };
}
