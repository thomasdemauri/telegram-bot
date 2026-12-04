import type { Stage } from "../../domain/catalog.ts";
import { defectRate, findFlow, type MetricsPeriod, type ProductionMetrics, type StageFlow } from "../../domain/metrics.ts";
import type { MetricsOverview } from "../../services/metrics-service.ts";
import { formatNumber } from "./number.ts";

const TIME_ZONE = "America/Sao_Paulo";

const dateFormat = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: TIME_ZONE });
const percentFormat = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 });

export const PERIOD_LABELS: Record<MetricsPeriod, string> = {
    "7d": "7 dias",
    "15d": "15 dias",
    "30d": "Mês",
};

const PERIOD_TITLES: Record<MetricsPeriod, string> = {
    "7d": "últimos 7 dias",
    "15d": "últimos 15 dias",
    "30d": "últimos 30 dias",
};

export const METRICS_PROMPT = "📊 Escolha o período das métricas:";

/**
 * Example:
 *   📊 Métricas — últimos 7 dias
 *   26/11 a 03/12
 *
 *   ✂️ Cortes: 1.200 peças em 3 lançamentos
 *
 *   👤 Jeferson
 *     Recebeu: 1.200 · Entregou: 800
 *     Defeitos: 30 (3,6%)
 *   👤 Larissa
 *     Recebeu: 800 · Entregou: 500
 *     Defeitos: 0
 *
 *   ✅ Finalizadas: 300
 *   ⚠️ Total de defeitos: 30
 */
export function formatMetricsReport({ catalog, metrics }: MetricsOverview): string {
    const workStages = catalog.stages.filter((stage) => !stage.isFinal);
    const finalStages = catalog.stages.filter((stage) => stage.isFinal);

    return [
        formatHeader(metrics),
        formatCuts(metrics),
        workStages.map((stage) => formatStageFlow(stage, findFlow(metrics.flows, stage.id))).join("\n"),
        [formatFinished(finalStages, metrics.flows), formatTotalDefects(metrics.flows)].join("\n"),
    ].join("\n\n");
}

function formatHeader({ period, since, until }: ProductionMetrics): string {
    return `📊 Métricas — ${PERIOD_TITLES[period]}\n${dateFormat.format(since)} a ${dateFormat.format(until)}`;
}

function formatCuts({ cuts }: ProductionMetrics): string {
    const launches = cuts.launches === 1 ? "1 lançamento" : `${formatNumber(cuts.launches)} lançamentos`;
    return `✂️ Cortes: ${formatNumber(cuts.pieces)} peças em ${launches}`;
}

function formatStageFlow(stage: Stage, flow: StageFlow): string {
    return [
        `👤 ${stage.name}`,
        `  Recebeu: ${formatNumber(flow.received)} · Entregou: ${formatNumber(flow.delivered)}`,
        `  Defeitos: ${formatDefects(flow)}`,
    ].join("\n");
}

function formatDefects(flow: StageFlow): string {
    if (flow.defective === 0) {
        return "0";
    }
    return `${formatNumber(flow.defective)} (${percentFormat.format(defectRate(flow))})`;
}

function formatFinished(finalStages: Stage[], flows: StageFlow[]): string {
    const finished = finalStages.reduce((sum, stage) => sum + findFlow(flows, stage.id).received, 0);
    return `✅ Finalizadas: ${formatNumber(finished)}`;
}

function formatTotalDefects(flows: StageFlow[]): string {
    const total = flows.reduce((sum, flow) => sum + flow.defective, 0);
    return `⚠️ Total de defeitos: ${formatNumber(total)}`;
}
