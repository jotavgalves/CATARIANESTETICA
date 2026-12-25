import { fieldGroup, pageHeading, photoField, saveBar, textArea, textInput } from "../fields";
import type { AdminViewState } from "../view-state";

export function renderSettings({ data }: AdminViewState): string {
  const item = data.settings;
  return `
    ${pageHeading("Contato e dados", "Telefone, endereço, marca e o texto que aparece no Google.")}
    <form data-form="settings">
      ${fieldGroup("Contato", `
        ${textInput("phone", "Telefone com DDD", item.phone, { required: true, half: true, help: "Aparece no rodapé e recebe as mensagens dos tratamentos." })}
        ${textInput("instagram_url", "Link do Instagram", item.instagram_url, { type: "url", half: true })}
        ${textInput("whatsapp", "WhatsApp dos botões principais", item.whatsapp, { required: true, help: "Um número com 55 e DDD, ou o link de rastreio dos anúncios." })}
        ${textInput("email", "E-mail público", item.email, { type: "email", half: true })}`)}
      ${fieldGroup("Endereço", `
        ${textInput("address_line", "Rua, número e bairro", item.address_line)}
        ${textInput("city", "Cidade", item.city, { half: true })}
        ${textInput("state", "Estado", item.state, { half: true })}
        ${textInput("opening_hours", "Horário", item.opening_hours, { half: true })}
        ${textInput("maps_url", "Link da rota no Google Maps", item.maps_url, { type: "url", half: true })}`)}
      ${fieldGroup("Marca", `
        ${textInput("professional_name", "Nome no site", item.professional_name, { required: true, half: true })}
        ${photoField("logo_url", "Marca", item.logo_url, "logo_header", { help: "Fica sobre fundo vinho. Use a versão clara, em SVG ou PNG transparente." })}
        ${photoField("favicon_url", "Ícone da aba", item.favicon_url, "favicon", { help: "O desenho pequeno na aba do navegador." })}`)}
      ${fieldGroup("Google", `
        ${textInput("seo_title", "Título", item.seo_title, { help: "Até 60 letras aparecem inteiras." })}
        ${textArea("seo_description", "Descrição", item.seo_description, { rows: 3, help: "Até 155 letras aparecem inteiras." })}`)}
      ${fieldGroup("Rodapé", textArea("footer_text", "Aviso no fim da página", item.footer_text, { rows: 2 }))}
      ${saveBar("Salvar contato e dados", false)}
    </form>
    <form class="separate-form" data-form="password">
      ${fieldGroup("Senha do painel", `
        ${textInput("new_password", "Senha nova", "", { type: "password", required: true, autocomplete: "new-password", minlength: 10, half: true, help: "Pelo menos 10 caracteres." })}
        ${textInput("confirm_password", "Repita a senha", "", { type: "password", required: true, autocomplete: "new-password", minlength: 10, half: true })}
        <button class="button" type="submit">Trocar senha</button>`)}
    </form>`;
}
