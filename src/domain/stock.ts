export interface StockBalance {
    stageId: number;
    colorId: number;
    quantity: number;
}

export function availableQuantity(balances: StockBalance[], stageId: number, colorId: number): number {
    const balance = balances.find((b) => b.stageId === stageId && b.colorId === colorId);
    return balance?.quantity ?? 0;
}
