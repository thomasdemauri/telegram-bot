/**
 * Inserts the initial stages and colors. Safe to run more than once:
 * rows that already exist are skipped.
 *
 * Edit the lists below to match the factory, then run `deno task db:seed`.
 */
import { db } from "./database.ts";
import { colors, stages } from "./schema/schema.ts";

const INITIAL_STAGES = [
    /** Freshly cut pieces wait here until they are sent to someone. */
    { name: "Estoque", position: 0, isFinal: false },
    { name: "Jeferson", position: 1, isFinal: false },
    { name: "Larissa", position: 2, isFinal: false },
    { name: "Valdecir", position: 3, isFinal: false },
    { name: "Pronto", position: 4, isFinal: true },
];

const INITIAL_COLORS = [
    { name: "Vermelho" },
    { name: "Verde" },
    { name: "Azul" },
    { name: "Amarelo" },
];

async function seed(): Promise<void> {
    await db.insert(stages).values(INITIAL_STAGES).onConflictDoNothing();
    await db.insert(colors).values(INITIAL_COLORS).onConflictDoNothing();
    console.log("Seed finished.");
}

await seed();
await db.$client.end();
