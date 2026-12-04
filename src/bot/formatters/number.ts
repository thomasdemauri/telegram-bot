const numberFormat = new Intl.NumberFormat("pt-BR");

/** 1200 → "1.200" */
export function formatNumber(value: number): string {
    return numberFormat.format(value);
}
