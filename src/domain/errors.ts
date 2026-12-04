/** A launch rejected by a business rule. The message is shown to the user as is. */
export class LaunchError extends Error {
    constructor(userMessage: string) {
        super(userMessage);
        this.name = "LaunchError";
    }
}
