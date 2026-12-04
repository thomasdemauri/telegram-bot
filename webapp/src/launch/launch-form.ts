import type { Color, LaunchFormData, LaunchItem, LaunchSubmission, Stage } from "./types";

/** Raw text typed in an input, by color id. */
export type QuantityInputs = Record<number, string>;

export interface LaunchFormState {
    fromStageId: number | null;
    toStageId: number | null;
    /** Good pieces that move on. */
    quantities: QuantityInputs;
    /** Defective pieces discarded at the origin. Only used when leaving a stage. */
    defects: QuantityInputs;
}

export interface ColorLine {
    color: Color;
    /** null when there is no limit (new entry). Defects can only be typed when it's not null. */
    available: number | null;
    quantityInput: string;
    defectInput: string;
    error: string | null;
}

export interface LaunchFormSummary {
    lines: ColorLine[];
    items: LaunchItem[];
    total: number;
    totalDefects: number;
    canSubmit: boolean;
}

// ---------- Stage options ----------

/** Pieces can leave any stage except the final one. */
export function getOriginStages(formData: LaunchFormData): Stage[] {
    return sortByPosition(formData.stages.filter((stage) => !stage.isFinal));
}

/** Any stage except the origin. A new entry can't go straight to the final stage. */
export function getDestinationStages(formData: LaunchFormData, fromStageId: number | null): Stage[] {
    return sortByPosition(formData.stages.filter((stage) => {
        if (stage.id === fromStageId) return false;
        if (fromStageId === null && stage.isFinal) return false;
        return true;
    }));
}

export function initialFormState(formData: LaunchFormData): LaunchFormState {
    const fromStageId = getOriginStages(formData)[0]?.id ?? null;

    return {
        fromStageId,
        toStageId: getDestinationStages(formData, fromStageId)[0]?.id ?? null,
        quantities: {},
        defects: {},
    };
}

function sortByPosition(stages: Stage[]): Stage[] {
    return [...stages].sort((a, b) => a.position - b.position);
}

// ---------- Quantities and validation ----------

export function availableQuantity(formData: LaunchFormData, stageId: number, colorId: number): number {
    const balance = formData.stock.find((b) => b.stageId === stageId && b.colorId === colorId);
    return balance?.quantity ?? 0;
}

/** Empty input counts as 0. Returns NaN for anything that isn't a whole number. */
function parseQuantity(input: string): number {
    const trimmed = input.trim();
    if (trimmed === "") return 0;
    return /^\d+$/.test(trimmed) ? Number(trimmed) : Number.NaN;
}

function toItem(line: ColorLine): LaunchItem {
    return {
        colorId: line.color.id,
        quantity: parseQuantity(line.quantityInput),
        defective: parseQuantity(line.defectInput),
    };
}

/** Good + defective pieces both leave the origin, so together they can't exceed its stock. */
function validateLine(line: ColorLine): string | null {
    const { quantity, defective } = toItem(line);

    if (Number.isNaN(quantity) || Number.isNaN(defective)) return "Número inválido";
    if (line.available !== null && quantity + defective > line.available) return `Máximo ${line.available} no total`;
    return null;
}

function buildColorLine(formData: LaunchFormData, state: LaunchFormState, color: Color): ColorLine {
    const leavingStage = state.fromStageId !== null;
    const line: ColorLine = {
        color,
        available: leavingStage ? availableQuantity(formData, state.fromStageId!, color.id) : null,
        quantityInput: state.quantities[color.id] ?? "",
        defectInput: leavingStage ? state.defects[color.id] ?? "" : "",
        error: null,
    };

    return { ...line, error: validateLine(line) };
}

/** When leaving a stage, only colors that have stock there are listed. */
function isListed(line: ColorLine): boolean {
    return line.available === null || line.available > 0;
}

function hasPieces(item: LaunchItem): boolean {
    return item.quantity + item.defective > 0;
}

export function summarizeForm(formData: LaunchFormData, state: LaunchFormState): LaunchFormSummary {
    const lines = formData.colors
        .map((color) => buildColorLine(formData, state, color))
        .filter(isListed);

    const hasErrors = lines.some((line) => line.error !== null);
    const items = hasErrors ? [] : lines.map(toItem).filter(hasPieces);

    return {
        lines,
        items,
        total: items.reduce((sum, item) => sum + item.quantity, 0),
        totalDefects: items.reduce((sum, item) => sum + item.defective, 0),
        canSubmit: state.toStageId !== null && items.length > 0 && !hasErrors,
    };
}

export function buildSubmission(
    formData: LaunchFormData,
    state: LaunchFormState,
    items: LaunchItem[],
): LaunchSubmission {
    return {
        userId: formData.userId,
        fromStageId: state.fromStageId,
        toStageId: state.toStageId!,
        items,
    };
}
