import { escapeHtml } from "../../lib/html";
import { textInput } from "../fields";
import type { LoginViewState } from "../view-state";

export function renderLogin(state: LoginViewState): string {
  const recovery = state.recoveryMinutes > 0 ? `Novo e-mail em ${state.recoveryMinutes} min` : "Esqueci a senha";
  return `
    <main class="login-page">
      <div class="login-photo"><img class="login-mark" src="/assets/marca-nude.svg" alt=""></div>
      <form class="login-form" data-form="login">
        <h1>Painel da Catarina Queiroz</h1>
        <p>Entre com o e-mail e a senha cadastrados.</p>
        ${state.message ? `<div class="form-message${state.isError ? " is-error" : ""}" role="status">${escapeHtml(state.message)}</div>` : ""}
        ${textInput("email", "E-mail", state.email, { type: "email", required: true, autocomplete: "email" })}
        ${textInput("password", "Senha", "", { type: "password", required: true, autocomplete: "current-password", minlength: 8 })}
        <button class="button button-primary" type="submit">Entrar</button>
        <button class="button button-quiet" type="button" data-auth-recovery${state.recoveryMinutes > 0 ? " disabled" : ""}>${recovery}</button>
      </form>
    </main>`;
}
