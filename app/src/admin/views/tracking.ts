import { checkbox, fieldGroup, pageHeading, saveBar, textInput } from "../fields";
import type { AdminViewState } from "../view-state";

export function renderTracking({ data }: AdminViewState): string {
  const item = data.tracking;
  return `
    ${pageHeading("Medição", "Pixel da Meta, Google Analytics e Google Ads. Mexa aqui só com quem cuida dos anúncios.")}
    <form data-form="tracking">
      ${fieldGroup("Meta", `
        ${textInput("meta_pixel_id", "ID do pixel", item.meta_pixel_id, { half: true })}
        ${checkbox("meta_browser_enabled", "Medir pelo navegador", item.meta_browser_enabled)}
        ${checkbox("meta_server_enabled", "Medir pelo servidor (CAPI)", item.meta_server_enabled)}`)}
      ${fieldGroup("Google Analytics", `
        ${textInput("ga4_measurement_id", "ID de medição (GA4)", item.ga4_measurement_id, { half: true })}
        ${checkbox("ga4_browser_enabled", "Medir pelo navegador", item.ga4_browser_enabled)}
        ${checkbox("ga4_server_enabled", "Medir pelo servidor", item.ga4_server_enabled)}`)}
      ${fieldGroup("Google Ads", `
        ${textInput("google_ads_conversion_id", "ID de conversão", item.google_ads_conversion_id, { half: true })}
        ${textInput("google_ads_conversion_label", "Rótulo de conversão", item.google_ads_conversion_label, { half: true })}
        ${checkbox("google_ads_browser_enabled", "Medir pelo navegador", item.google_ads_browser_enabled)}
        ${checkbox("google_ads_server_enabled", "Medir pelo servidor", item.google_ads_server_enabled)}`)}
      ${saveBar("Salvar medição", false)}
    </form>
    <form class="separate-form" data-form="tracking-secrets">
      ${fieldGroup("Chaves da medição pelo servidor", `
        ${textInput("metaAccessToken", "Token da Meta", "", { type: "password", half: true, autocomplete: "off" })}
        ${textInput("metaApiVersion", "Versão da API da Meta", "v23.0", { half: true })}
        ${textInput("ga4ApiSecret", "Segredo da API do GA4", "", { type: "password", half: true, autocomplete: "off" })}
        ${textInput("googleOAuthAccessToken", "Token do Google", "", { type: "password", half: true, autocomplete: "off" })}
        ${textInput("googleDataManagerEndpoint", "Endereço do Google Data Manager", "")}
        ${textInput("googleOperatingAccountId", "Conta do Google Ads", "", { half: true })}
        ${textInput("googleLoginAccountId", "Conta de acesso do Google Ads", "", { half: true })}
        ${textInput("googleConversionActionId", "Ação de conversão", "", { half: true })}
        <button class="button" type="submit">Salvar chaves</button>`, "Ficam criptografadas e não voltam para esta tela. Preencha só o que for trocar.")}
    </form>`;
}
