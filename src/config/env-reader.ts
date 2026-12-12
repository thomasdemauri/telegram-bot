export function requireEnv(name: string): string {
    const value = Deno.env.get(name);

    if (!value) {
        throw new Error(`${name} missing in .env`);
    }

    return value;
}

export function optionalEnv(name: string, fallback: string): string {
    return Deno.env.get(name) || fallback;
}
