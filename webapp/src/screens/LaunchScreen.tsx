import { ColorQuantityList } from "../components/ColorQuantityList";
import { StageRoute } from "../components/StageRoute";
import { SubmitBar } from "../components/SubmitBar";
import type { LaunchFormData } from "../launch/types";
import { useLaunchForm } from "../launch/use-launch-form";

interface LaunchScreenProps {
    formData: LaunchFormData;
}

export function LaunchScreen({ formData }: LaunchScreenProps) {
    const form = useLaunchForm(formData);

    return (
        <div className="flex min-h-dvh flex-col">
            <main className="mx-auto w-full max-w-md flex-1 space-y-6 px-5 pt-6 pb-8">
                <header className="border-b-2 border-dashed border-accent/40 pb-4">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">Estoque</p>
                    <h1 className="mt-1 text-2xl font-semibold">Lançamento</h1>
                </header>

                <StageRoute
                    originStages={form.originStages}
                    destinationStages={form.destinationStages}
                    fromStageId={form.state.fromStageId}
                    toStageId={form.state.toStageId}
                    onOriginChange={form.selectOrigin}
                    onDestinationChange={form.selectDestination}
                />

                <ColorQuantityList
                    lines={form.summary.lines}
                    onQuantityChange={form.setQuantity}
                    onDefectsChange={form.setDefects}
                />
            </main>

            <SubmitBar
                total={form.summary.total}
                totalDefects={form.summary.totalDefects}
                disabled={!form.summary.canSubmit}
                onSubmit={form.submit}
            />
        </div>
    );
}
