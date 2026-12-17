import {
  escapeDeviceText,
  renderDeviceCompact,
} from "./ha-design-device-compact.js?v=adaptive-compact-20260827-1";

const icon = (name) => {
  const paths = {
    power: '<path d="M12 3v8"/><path d="M7.2 5.7a8 8 0 1 0 9.6 0"/>',
    volume: '<path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',
    mute: '<path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="m17 9 5 5M22 9l-5 5"/>',
    source: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
  };
  return `<span class="section-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${paths[name]}</svg></span>`;
};

const tvVisual = (model, context) => `
  <div class="tv-scene ${context}-scene ${model.isOn ? "is-on" : "is-off"}">
    <img src="${model.heroImage}" alt="">
  </div>`;

const statusCopy = (model) => {
  if (model.unavailable) return "TV 연결을 확인할 수 없어요.";
  return model.isOn ? "TV가 켜져 있어요." : "TV가 꺼져 있어요.";
};

const volumeCopy = (model) => {
  if (!model.isOn) return "TV가 켜져 있을 때 조절할 수 있어요";
  if (model.muted) return "음소거 중";
  return model.volumePercent === null ? "한 단계씩 조절해요" : `현재 ${model.volumePercent}%`;
};

export const renderTvCard = (model) => {
  const badge = model.unavailable ? "확인 필요" : model.isOn ? "켜짐" : "꺼짐";
  const status = statusCopy(model);
  const disabled = (enabled) => (enabled ? "" : "disabled");

  return `
    ${renderDeviceCompact({
      className: `device-card tv-card ${model.isOn ? "is-on" : "is-off"}`,
      attributes: `role="button" tabindex="0" aria-haspopup="dialog" aria-controls="${model.dialogId}" aria-expanded="${model.dialogOpen}" aria-label="${escapeDeviceText(model.title)} 상세 열기" data-action="open"`,
      visual: tvVisual(model, "compact"),
      visualClass: "compact-hero",
      eyebrow: model.eyebrow,
      title: model.title,
      statusItems: [model.modelName, status],
      narrowStatusItem: status,
      badge,
    })}

    <dialog id="${model.dialogId}" class="details-dialog" aria-labelledby="${model.dialogId}-title">
      <article class="details-panel">
        <header class="modal-hero">
          ${tvVisual(model, "modal")}
          <span class="modal-hero-copy">
            <small>${escapeDeviceText(model.eyebrow)}</small>
            <strong id="${model.dialogId}-title">${escapeDeviceText(model.title)}</strong>
            <span>${escapeDeviceText(model.modelName)}</span>
          </span>
          <button class="dialog-close" type="button" aria-label="${escapeDeviceText(model.title)} 상세 닫기" data-action="close">×</button>
        </header>
        <div class="details-content">
          ${model.supportsTurnOff ? `
          <section class="control-row">
            ${icon("power")}
            <span class="control-copy">
              <strong>전원</strong>
              <small>${escapeDeviceText(status)}</small>
            </span>
            <button class="action-button" type="button" data-action="power-off" ${disabled(model.isOn)}>끄기</button>
          </section>` : ""}
          ${model.supportsVolumeStep || model.supportsMute ? `
          <section class="control-group" aria-labelledby="${model.dialogId}-volume">
            <div class="control-row">
              ${icon("volume")}
              <span class="control-copy">
                <strong id="${model.dialogId}-volume">볼륨</strong>
                <small>${escapeDeviceText(volumeCopy(model))}</small>
              </span>
              ${model.supportsVolumeStep ? `
              <span class="stepper">
                <button type="button" data-action="volume-down" aria-label="볼륨 낮추기" ${disabled(model.isOn)}>−</button>
                <button type="button" data-action="volume-up" aria-label="볼륨 높이기" ${disabled(model.isOn)}>+</button>
              </span>` : ""}
            </div>
            ${model.supportsMute ? `
            <div class="control-row">
              ${icon("mute")}
              <span class="control-copy">
                <strong>음소거</strong>
                <small>${model.isOn ? (model.muted ? "소리가 꺼져 있어요" : "소리가 켜져 있어요") : "TV가 꺼져 있어요"}</small>
              </span>
              <button class="switch" type="button" role="switch" data-action="mute" aria-label="음소거" aria-checked="${model.muted}" ${disabled(model.isOn && model.muteKnown)}><span aria-hidden="true"></span></button>
            </div>` : ""}
          </section>` : ""}
          ${model.sources.length ? `
          <section class="control-group" aria-labelledby="${model.dialogId}-source">
            <div class="control-row source-row">
              ${icon("source")}
              <span class="control-copy">
                <strong id="${model.dialogId}-source">입력 전환</strong>
                <small>${model.currentSource ? `현재 입력 ${escapeDeviceText(model.currentSource)}` : "TV가 현재 입력을 알려 주지 않아요"}</small>
              </span>
              <span class="source-options">
                ${model.sources.map((source) => `
                  <button type="button" data-action="source" data-source="${escapeDeviceText(source)}" aria-pressed="${model.currentSource === source}" ${disabled(model.isOn)}>${escapeDeviceText(source)}</button>`).join("")}
              </span>
            </div>
          </section>` : ""}
          ${model.supportsTurnOn ? "" : '<p class="capability-note">TV 켜기는 지원하지 않아요. 리모컨이나 TV 버튼으로 켜 주세요.</p>'}
        </div>
      </article>
    </dialog>
    <p class="sr-only" aria-live="polite" data-role="announcement"></p>`;
};
