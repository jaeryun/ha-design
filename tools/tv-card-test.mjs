import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const card = await readFile(`${root}/www/ha-design/ha-design-tv-card.js`, "utf8");

const originalHTMLElement = globalThis.HTMLElement;
const originalCustomElements = globalThis.customElements;
const originalWindow = globalThis.window;
const registeredElements = new Map();

globalThis.HTMLElement = class {};
globalThis.customElements = {
  define(name, constructor) {
    registeredElements.set(name, constructor);
  },
  get(name) {
    return registeredElements.get(name);
  },
};
globalThis.window = {};

try {
  const sourceUrl = `data:text/javascript;base64,${Buffer.from(card).toString("base64")}`;
  const { tvModel, tvServiceCall, TV_FEATURES } = await import(sourceUrl);
  const TvCard = registeredElements.get("ha-design-tv-card");
  assert.ok(TvCard, "custom element was not registered");
  assert.deepEqual(TvCard.prototype.getGridOptions(), { columns: 6, min_columns: 4, max_columns: 12 });
  const form = TvCard.getConfigForm();
  assert.deepEqual(form.schema[0].selector.entity.filter, { domain: "media_player", device_class: "tv" });
  assert.throws(() => form.assertConfig({ entity: "remote.geosil_tv_kq75qd70afxkr" }));
  assert.ok(window.customCards.some((entry) => entry.type === "ha-design-tv-card"));

  const config = { entity: "media_player.geosil_tv_kq75qd70afxkr" };
  // 2026-12-17 live HA samsungtv 상태: supported_features 24381(켜기 128 없음), 입력 TV/HDMI.
  const liveTv = (state = "on", attributes = {}) => ({
    state,
    attributes: {
      source_list: ["TV", "HDMI"],
      is_volume_muted: false,
      device_class: "tv",
      supported_features: 24381,
      ...attributes,
    },
  });
  const on = tvModel(liveTv(), config);
  assert.equal(on.supportsTurnOn, false, "live TV must not expose turn on");
  assert.equal(on.supportsTurnOff, true);
  assert.equal(on.supportsVolumeStep, true);
  assert.equal(on.supportsMute, true);
  assert.deepEqual(on.sources, ["TV", "HDMI"]);
  assert.equal(on.currentSource, null, "samsungtv does not report the current source");
  assert.equal(on.volumePercent, null, "samsungtv does not report the volume level");

  const target = { entity_id: config.entity };
  assert.deepEqual(tvServiceCall("power-off", on), ["media_player", "turn_off", target]);
  assert.deepEqual(tvServiceCall("volume-up", on), ["media_player", "volume_up", target]);
  assert.deepEqual(tvServiceCall("volume-down", on), ["media_player", "volume_down", target]);
  assert.deepEqual(tvServiceCall("mute", on), ["media_player", "volume_mute", { ...target, is_volume_muted: true }]);
  assert.deepEqual(
    tvServiceCall("mute", tvModel(liveTv("on", { is_volume_muted: true }), config)),
    ["media_player", "volume_mute", { ...target, is_volume_muted: false }],
  );
  assert.deepEqual(tvServiceCall("source", on, "HDMI"), ["media_player", "select_source", { ...target, source: "HDMI" }]);
  assert.equal(tvServiceCall("source", on, "Netflix"), null, "only source_list entries are selectable");
  assert.equal(tvServiceCall("power-on", on), null, "turn on is never mapped");
  assert.equal(
    tvServiceCall("source", tvModel(liveTv("on", { source: "HDMI" }), config), "HDMI"),
    null,
    "current source is not requested again",
  );

  for (const state of ["off", "unavailable", "unknown"]) {
    const inactive = tvModel(liveTv(state), config);
    assert.equal(inactive.isOn, false);
    for (const action of ["power-off", "volume-up", "volume-down", "mute"]) {
      assert.equal(tvServiceCall(action, inactive), null, `${action} must be blocked while ${state}`);
    }
    assert.equal(tvServiceCall("source", inactive, "HDMI"), null);
  }

  const noMuteState = tvModel(liveTv("on", { is_volume_muted: undefined }), config);
  assert.equal(tvServiceCall("mute", noMuteState), null, "unknown mute state must not be toggled");

  const minimal = tvModel(liveTv("on", { supported_features: TV_FEATURES.TURN_OFF }), config);
  assert.deepEqual(minimal.sources, []);
  assert.equal(tvServiceCall("volume-up", minimal), null);
  assert.equal(tvServiceCall("mute", minimal), null);
  assert.equal(tvServiceCall("source", minimal, "HDMI"), null);
} finally {
  globalThis.HTMLElement = originalHTMLElement;
  globalThis.customElements = originalCustomElements;
  globalThis.window = originalWindow;
}

console.log("PASS TV card feature gating and media_player service mapping");
