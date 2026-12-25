import { escapeHtml } from "../lib/html";
import { authErrorMessage, consumeAuthUrlNotice, updatePassword, waitForSession } from "./auth-controller";
import { textInput } from "./fields";

function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Required element not found: ${selector}`);
  return element;
}

const root = requiredElement<HTMLElement>("#reset-root");

function renderError(message: string, code: string): void {
  root.innerHTML = `
    <h1>O link não funcionou</h1>
    <div class="form-message is-error">${escapeHtml(message)}</div>
    <p>Código: ${escapeHtml(code)}</p>
    <a class="button button-primary" href="/admin/">Voltar para o painel</a>`;
}

function renderForm(): void {
  root.innerHTML = `
    <h1>Crie a senha nova</h1>
    <form class="form-grid" data-reset-password>
      ${textInput("new_password", "Senha nova", "", { type: "password", autocomplete: "new-password", minlength: 10, required: true, help: "Pelo menos 10 caracteres." })}
      ${textInput("confirm_password", "Repita a senha", "", { type: "password", autocomplete: "new-password", minlength: 10, required: true })}
      <div class="form-message" data-reset-status hidden></div>
      <button class="button button-primary" type="submit">Salvar senha</button>
    </form>`;
}

async function initialize(): Promise<void> {
  const notice = consumeAuthUrlNotice();
  if (notice?.isError) {
    renderError(notice.message, notice.code ?? "AUTH_LINK_INVALID");
    return;
  }

  const session = await waitForSession();
  if (!session) {
    renderError("Este link expirou, já foi utilizado ou não criou uma sessão válida. Solicite uma nova recuperação.", "AUTH_RECOVERY_SESSION_MISSING");
    return;
  }

  renderForm();
}

root.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.matches("[data-reset-password]")) return;

  const data = new FormData(form);
  const password = String(data.get("new_password") ?? "");
  const confirmation = String(data.get("confirm_password") ?? "");
  const status = form.querySelector<HTMLElement>("[data-reset-status]");
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');

  const showStatus = (message: string, isError: boolean): void => {
    if (!status) return;
    status.hidden = false;
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  };

  if (password.length < 10) {
    showStatus("Use uma senha com pelo menos 10 caracteres.", true);
    return;
  }
  if (password !== confirmation) {
    showStatus("As senhas não são iguais.", true);
    return;
  }

  if (button) button.disabled = true;
  showStatus("Salvando", false);
  void updatePassword(password).then(() => {
    window.location.assign("/admin/?password_updated=1");
  }).catch((error: unknown) => {
    if (button) button.disabled = false;
    showStatus(authErrorMessage(error), true);
  });
});

void initialize().catch((error: unknown) => {
  renderError(authErrorMessage(error), "AUTH_RECOVERY_BOOT_FAILED");
});
