export interface Stage {
    id: number;
    name: string;
    position: number;
    isFinal: boolean;
}

export interface Color {
    id: number;
    name: string;
}

/** Stages and colors that exist, loaded together for validation and display. */
export interface Catalog {
    stages: Stage[];
    colors: Color[];
}

export function findStage(catalog: Catalog, stageId: number): Stage | undefined {
    return catalog.stages.find((stage) => stage.id === stageId);
}

export function findColor(catalog: Catalog, colorId: number): Color | undefined {
    return catalog.colors.find((color) => color.id === colorId);
}
