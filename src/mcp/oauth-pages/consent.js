// Sign-in and consent page for MCP clients, driven by Supabase Auth's OAuth 2.1 server.
// Supabase redirects here with ?authorization_id=...; we sign the user in, then approve or deny.
// Runs in the browser, not in Deno: a pinned CDN URL is the only way to load it.
// deno-lint-ignore no-import-prefix
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";

const MESSAGES = {
    missingAuthorization: "Link de autorização inválido. Comece a conexão de novo pelo aplicativo.",
    loginFailed: "E-mail ou senha incorretos.",
    loadFailed: "Não foi possível carregar o pedido de autorização. Ele pode ter expirado: tente conectar de novo.",
    decisionFailed: "Não foi possível concluir. Tente conectar de novo pelo aplicativo.",
};

const views = {
    loading: document.getElementById("loading-view"),
    login: document.getElementById("login-view"),
    consent: document.getElementById("consent-view"),
};

function showView(name) {
    for (const [key, element] of Object.entries(views)) {
        element.hidden = key !== name;
    }
}

function showError(message) {
    const element = document.getElementById("error");
    element.textContent = message;
    element.hidden = false;
}

function clearError() {
    document.getElementById("error").hidden = true;
}

function setButtonsDisabled(disabled) {
    for (const button of document.querySelectorAll("button")) {
        button.disabled = disabled;
    }
}

async function createSupabase() {
    const response = await fetch("/oauth/config.json");
    const { supabaseUrl, supabasePublishableKey } = await response.json();
    return createClient(supabaseUrl, supabasePublishableKey);
}

function readAuthorizationId() {
    return new URLSearchParams(location.search).get("authorization_id");
}

async function hasSession(supabase) {
    const { data } = await supabase.auth.getUser();
    return Boolean(data.user);
}

function showLogin(supabase, authorizationId) {
    showView("login");

    document.getElementById("login-form").addEventListener("submit", async (event) => {
        event.preventDefault();
        clearError();
        setButtonsDisabled(true);

        const form = new FormData(event.target);
        const { error } = await supabase.auth.signInWithPassword({
            email: form.get("email"),
            password: form.get("password"),
        });

        setButtonsDisabled(false);

        if (error) {
            showError(MESSAGES.loginFailed);
            return;
        }

        await showConsent(supabase, authorizationId);
    });
}

async function showConsent(supabase, authorizationId) {
    showView("loading");
    const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);

    if (error) {
        showError(MESSAGES.loadFailed);
        return;
    }

    // No authorization_id means this client was already approved: go straight back to it.
    if (!("authorization_id" in data)) {
        location.assign(data.redirect_url);
        return;
    }

    document.getElementById("client-name").textContent = data.client.name || "Um aplicativo";
    document.getElementById("user-email").textContent = data.user.email;
    showView("consent");
}

async function decide(supabase, authorizationId, approve) {
    clearError();
    setButtonsDisabled(true);

    const decision = approve
        ? supabase.auth.oauth.approveAuthorization(authorizationId, { skipBrowserRedirect: true })
        : supabase.auth.oauth.denyAuthorization(authorizationId, { skipBrowserRedirect: true });
    const { data, error } = await decision;

    if (error) {
        setButtonsDisabled(false);
        showError(MESSAGES.decisionFailed);
        return;
    }

    location.assign(data.redirect_url);
}

function bindConsentButtons(supabase, authorizationId) {
    document.getElementById("approve").addEventListener("click", () => decide(supabase, authorizationId, true));
    document.getElementById("deny").addEventListener("click", () => decide(supabase, authorizationId, false));
    document.getElementById("sign-out").addEventListener("click", async () => {
        await supabase.auth.signOut();
        location.reload();
    });
}

async function main() {
    const authorizationId = readAuthorizationId();

    if (!authorizationId) {
        showView(null);
        showError(MESSAGES.missingAuthorization);
        return;
    }

    const supabase = await createSupabase();
    bindConsentButtons(supabase, authorizationId);

    if (await hasSession(supabase)) {
        await showConsent(supabase, authorizationId);
    } else {
        showLogin(supabase, authorizationId);
    }
}

main();
