import type { Stage } from "../launch/types";
import { StageSelect } from "./StageSelect";

interface StageRouteProps {
    originStages: Stage[];
    destinationStages: Stage[];
    fromStageId: number | null;
    toStageId: number | null;
    onOriginChange: (stageId: number | null) => void;
    onDestinationChange: (stageId: number) => void;
}

/** "De → Para" pair of selects. */
export function StageRoute(props: StageRouteProps) {
    return (
        <section className="flex items-end gap-2">
            <StageSelect
                label="De"
                stages={props.originStages}
                value={props.fromStageId}
                onChange={props.onOriginChange}
                newEntryLabel="Novo corte"
            />
            <span className="pb-3 text-lg text-accent" aria-hidden>→</span>
            <StageSelect
                label="Para"
                stages={props.destinationStages}
                value={props.toStageId}
                onChange={(stageId) => stageId !== null && props.onDestinationChange(stageId)}
            />
        </section>
    );
}
