const DEFAULT_HERO_IMAGE =
  "https://images.samsung.com/kdp/goods/2024/02/22/534e1879-b037-4270-813d-c149eabbb069.png?$Q90_1248_832_F_JPG$";

const MODULE_URLS = [
  "./ha-design-device-compact.js?v=adaptive-compact-20260827-1",
  "./ha-design-tv-card.styles.js?v=tv-20261217-1",
  "./ha-design-tv-card.template.js?v=tv-20261217-1",
];

// Home Assistant MediaPlayerEntityFeature 비트. 실제 entity의 supported_features만 권위로 쓴다.
export const TV_FEATURES = {
  VOLUME_SET: 4,
  VOLUME_MUTE: 8,
  TURN_ON: 128,
  TURN_OFF: 256,
  VOLUME_STEP: 1024,
  SELECT_SOURCE: 2048,
};

const INACTIVE_STATES = ["off", "standby", "unknown", "unavailable"];

const CONFIG_LABELS = {
  entity: "TV 미디어 플레이어 엔티티",
  title: "카드 제목",
  eyebrow: "상단 영문 라벨",
  model_name: "모델명",
  hero_image: "히어로 이미지 URL",
};

const isTvEntity = (hass, entityId) =>
  entityId?.startsWith("media_player.") &&
  hass?.states?.[entityId]?.attributes?.device_class === "tv";

const findTvEntity = (hass, entities = [], entitiesFallback = []) =>
  [...entities, ...entitiesFallback, ...Object.keys(hass?.states ?? {})]
    .find((entityId) => isTvEntity(hass, entityId));

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const resolveImageUrl = (value) => {
  const url = new URL(value ?? DEFAULT_HERO_IMAGE, document.baseURI);
  return ["http:", "https:"].includes(url.protocol) ? url.href : DEFAULT_HERO_IMAGE;
};

export const tvModel = (state, config) => {
  const features = Number(state.attributes?.supported_features) || 0;
  const supports = (bit) => (features & bit) === bit;
  const unavailable = ["unknown", "unavailable"].includes(state.state);
  const isOn = !INACTIVE_STATES.includes(state.state);
  const muted = state.attributes?.is_volume_muted;
  const volume = Number(state.attributes?.volume_level);
  const sources = supports(TV_FEATURES.SELECT_SOURCE) && Array.isArray(state.attributes?.source_list)
    ? state.attributes.source_list
    : [];
  return {
    unavailable,
    isOn,
    supportsTurnOn: supports(TV_FEATURES.TURN_ON),
    supportsTurnOff: supports(TV_FEATURES.TURN_OFF),
    supportsVolumeStep: supports(TV_FEATURES.VOLUME_STEP) || supports(TV_FEATURES.VOLUME_SET),
    supportsMute: supports(TV_FEATURES.VOLUME_MUTE),
    muteKnown: typeof muted === "boolean",
    muted: muted === true,
    volumePercent: Number.isFinite(volume) && state.attributes?.volume_level != null
      ? Math.round(volume * 100)
      : null,
    sources,
    currentSource: sources.includes(state.attributes?.source) ? state.attributes.source : null,
    entityId: config.entity,
  };
};

// 서비스 매핑은 HA media_player 표준 서비스만 쓴다. turn_on은 매핑하지 않는다.
export const tvServiceCall = (action, model, value) => {
  const target = { entity_id: model.entityId };
  if (!model.isOn) return null;
  if (action === "power-off" && model.supportsTurnOff) {
    return ["media_player", "turn_off", target];
  }
  if (action === "volume-up" && model.supportsVolumeStep) {
    return ["media_player", "volume_up", target];
  }
  if (action === "volume-down" && model.supportsVolumeStep) {
    return ["media_player", "volume_down", target];
  }
  if (action === "mute" && model.supportsMute && model.muteKnown) {
    return ["media_player", "volume_mute", { ...target, is_volume_muted: !model.muted }];
  }
  if (action === "source" && model.sources.includes(value) && value !== model.currentSource) {
    return ["media_player", "select_source", { ...target, source: value }];
  }
  return null;
};

class HADesignTvCard extends HTMLElement {
  static getConfigForm() {
    return {
      schema: [
        {
          name: "entity",
          required: true,
          selector: { entity: { filter: { domain: "media_player", device_class: "tv" } } },
        },
        { name: "title", selector: { text: {} } },
        { name: "eyebrow", selector: { text: {} } },
        { name: "model_name", selector: { text: {} } },
        { name: "hero_image", selector: { text: {} } },
      ],
      computeLabel: (schema) => CONFIG_LABELS[schema.name],
      assertConfig: (config) => {
        if (config.entity && !config.entity.startsWith("media_player.")) {
          throw new Error("media_player 엔티티만 사용할 수 있습니다");
        }
      },
    };
  }

  static getStubConfig(hass, entities, entitiesFallback) {
    return { entity: findTvEntity(hass, entities, entitiesFallback) };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._dialogOpen = false;
    this._documentOverflow = null;
    this._loadModules();
  }

  setConfig(config) {
    if (!config?.entity?.startsWith("media_player.")) {
      throw new Error("TV media_player 엔티티가 필요합니다");
    }
    this._config = config;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() {
    return 4;
  }

  getGridOptions() {
    return { columns: 6, min_columns: 4, max_columns: 12 };
  }

  disconnectedCallback() {
    this._restoreDocumentScroll();
  }

  _loadModules() {
    this._modulePromise ??= Promise.all(MODULE_URLS.map((url) => import(url)))
      .then(([compact, styles, template]) => {
        this._modules = { ...compact, ...styles, ...template };
        this._render();
        this.dispatchEvent(new CustomEvent("ha-design-card-ready"));
      })
      .catch((error) => {
        this._moduleError = error;
        this._render();
      });
  }

  _render() {
    if (!this._config || !this._hass) return;
    if (this._moduleError) {
      this.shadowRoot.innerHTML =
        '<ha-card class="config-error">TV 카드 모듈을 불러오지 못했습니다. 새로고침해 주세요.</ha-card>';
      return;
    }
    if (!this._modules) return;

    const activeAction = this.shadowRoot.activeElement?.dataset.action;
    const scrollTop = this.shadowRoot.querySelector(".details-panel")?.scrollTop ?? 0;
    const state = this._hass.states[this._config.entity];
    if (!state) {
      this._dialogOpen = false;
      this._restoreDocumentScroll();
      this.shadowRoot.innerHTML =
        `<ha-card class="config-error">엔티티를 찾을 수 없습니다: ${escapeHtml(this._config.entity)}</ha-card>`;
      return;
    }

    const title = this._config.title ?? "TV";
    this._model = {
      ...tvModel(state, this._config),
      title,
      eyebrow: this._config.eyebrow ?? "SAMSUNG · TV",
      modelName: this._config.model_name ?? state.attributes?.friendly_name ?? title,
      heroImage: escapeHtml(resolveImageUrl(this._config.hero_image)),
      dialogId: `ha-design-tv-${this._config.entity.replace(/[^a-z0-9_]/gi, "-")}`,
      dialogOpen: this._dialogOpen,
    };

    this._modules.patchCardDom(
      this.shadowRoot,
      `<style>${this._modules.tvCardStyles}</style>${this._modules.renderTvCard(this._model)}`,
      !this.shadowRoot.firstChild,
    );
    this._bindEvents();
    if (this._dialogOpen) {
      const dialog = this.shadowRoot.querySelector("dialog");
      if (dialog && !dialog.open) dialog.showModal();
      const panel = this.shadowRoot.querySelector(".details-panel");
      if (panel) panel.scrollTop = scrollTop;
      const focusTarget = this.shadowRoot.querySelector(`[data-action="${activeAction ?? "close"}"]:not(:disabled)`) ??
        this.shadowRoot.querySelector('[data-action="close"]');
      focusTarget?.focus();
    }
  }

  _bindEvents() {
    const launcher = this.shadowRoot.querySelector('[data-action="open"]');
    if (launcher) launcher.onclick = () => this._openDialog();
    if (launcher) launcher.onkeydown = (event) => {
      if (!["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      this._openDialog();
    };

    const dialog = this.shadowRoot.querySelector("dialog");
    if (dialog) dialog.onclick = (event) => {
      if (event.target === dialog) {
        dialog.close();
        return;
      }
      const control = event.target.closest?.("[data-action]");
      if (!control || control.disabled || control === launcher) return;
      if (control.dataset.action === "close") dialog.close();
      else this._runAction(control.dataset.action, control.dataset.source);
    };
    if (dialog) dialog.onclose = () => {
      this._dialogOpen = false;
      this._restoreDocumentScroll();
      launcher?.setAttribute("aria-expanded", "false");
      launcher?.focus();
    };
  }

  _runAction(action, value) {
    const call = tvServiceCall(action, this._model, value);
    if (!call) return;
    if (action === "power-off") {
      const message = this._model.supportsTurnOn
        ? `${this._model.title}을(를) 끌까요?`
        : `${this._model.title}을(를) 끌까요? 이 화면에서는 다시 켤 수 없어요.`;
      if (!window.confirm(message)) return;
    }
    const [domain, service, data] = call;
    this._hass.callService(domain, service, data);
    const announcement = this.shadowRoot.querySelector('[data-role="announcement"]');
    if (announcement) announcement.textContent = "TV에 요청을 보냈어요";
  }

  _openDialog() {
    const dialog = this.shadowRoot.querySelector("dialog");
    if (!dialog || dialog.open) return;
    this._dialogOpen = true;
    this.shadowRoot.querySelector('[data-action="open"]')
      ?.setAttribute("aria-expanded", "true");
    const root = this.ownerDocument.documentElement;
    this._documentOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    dialog.showModal();
    this.shadowRoot.querySelector('[data-action="close"]')?.focus();
  }

  _restoreDocumentScroll() {
    if (this._documentOverflow == null) return;
    this.ownerDocument.documentElement.style.overflow = this._documentOverflow;
    this._documentOverflow = null;
  }
}

if (!customElements.get("ha-design-tv-card")) {
  customElements.define("ha-design-tv-card", HADesignTvCard);
}

window.customCards = window.customCards ?? [];
const cardMetadata = {
  type: "ha-design-tv-card",
  name: "ha-design TV 카드",
  preview: true,
  description: "TV 전원 끄기·볼륨·음소거·입력 전환 카드",
  documentationURL: "https://github.com/jaeryun/ha-design",
  getEntitySuggestion: (hass, entityId) => (
    isTvEntity(hass, entityId)
      ? { config: { type: "custom:ha-design-tv-card", entity: entityId } }
      : null
  ),
};
const registeredCard = window.customCards.find(
  (card) => card.type === cardMetadata.type,
);
if (registeredCard) Object.assign(registeredCard, cardMetadata);
else window.customCards.push(cardMetadata);
