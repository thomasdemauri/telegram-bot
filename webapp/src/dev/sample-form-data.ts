import type { LaunchFormData } from "../launch/types";

/** Only used by `npm run dev` when the URL has no hash. Never shipped as real data. */
export const sampleFormData: LaunchFormData = {
    userId: 1,
    stages: [
        { id: 1, name: "Jeferson", position: 1, isFinal: false },
        { id: 2, name: "Larissa", position: 2, isFinal: false },
        { id: 3, name: "Valdecir", position: 3, isFinal: false },
        { id: 4, name: "Pronto", position: 4, isFinal: true },
    ],
    colors: [
        { id: 4, name: "Amarelo" },
        { id: 3, name: "Azul" },
        { id: 2, name: "Verde" },
        { id: 1, name: "Vermelho" },
    ],
    stock: [
        { stageId: 1, colorId: 1, quantity: 350 },
        { stageId: 1, colorId: 2, quantity: 250 },
        { stageId: 2, colorId: 3, quantity: 120 },
    ],
};
