import { useMemo, useState } from "react";
import { sendToBot } from "../telegram/telegram";
import {
    buildSubmission,
    getDestinationStages,
    getOriginStages,
    initialFormState,
    type LaunchFormState,
    summarizeForm,
} from "./launch-form";
import type { LaunchFormData } from "./types";

export function useLaunchForm(formData: LaunchFormData) {
    const [state, setState] = useState<LaunchFormState>(() => initialFormState(formData));

    const originStages = useMemo(() => getOriginStages(formData), [formData]);
    const destinationStages = useMemo(
        () => getDestinationStages(formData, state.fromStageId),
        [formData, state.fromStageId],
    );
    const summary = useMemo(() => summarizeForm(formData, state), [formData, state]);

    /** Changing the origin clears quantities and defects (limits change) and fixes an invalid destination. */
    function selectOrigin(fromStageId: number | null): void {
        const destinations = getDestinationStages(formData, fromStageId);

        setState((current) => ({
            fromStageId,
            toStageId: destinations.some((stage) => stage.id === current.toStageId)
                ? current.toStageId
                : destinations[0]?.id ?? null,
            quantities: {},
            defects: {},
        }));
    }

    function selectDestination(toStageId: number): void {
        setState((current) => ({ ...current, toStageId }));
    }

    function setQuantity(colorId: number, input: string): void {
        setState((current) => ({
            ...current,
            quantities: { ...current.quantities, [colorId]: input },
        }));
    }

    function setDefects(colorId: number, input: string): void {
        setState((current) => ({
            ...current,
            defects: { ...current.defects, [colorId]: input },
        }));
    }

    function submit(): void {
        if (!summary.canSubmit) return;
        sendToBot(buildSubmission(formData, state, summary.items));
    }

    return {
        state,
        originStages,
        destinationStages,
        summary,
        selectOrigin,
        selectDestination,
        setQuantity,
        setDefects,
        submit,
    };
}
