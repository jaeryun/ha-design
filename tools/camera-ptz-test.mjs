import assert from "node:assert/strict";

globalThis.HTMLElement = class {};
globalThis.customElements = { get: () => undefined, define() {} };
globalThis.window = {};
const { renderCameraView } =
  await import("../www/ha-design/ha-design-camera-card.template.js");

const state = (value, attributes = {}) => ({ state: value, attributes });
const entity = {
  camera: "camera.test",
  privacy: "switch.test_privacy",
  recording: "switch.test_recording",
  angle: "number.test_angle",
  up: "button.test_up",
  down: "button.test_down",
  left: "button.test_left",
  right: "button.test_right",
};
const config = {
  camera_entity: entity.camera,
  privacy_entity: entity.privacy,
  recording_entity: entity.recording,
  movement_angle_entity: entity.angle,
  move_up_entity: entity.up,
  move_down_entity: entity.down,
  move_left_entity: entity.left,
  move_right_entity: entity.right,
};
const hass = {
  states: {
    [entity.camera]: state("idle"),
    [entity.privacy]: state("off"),
    [entity.recording]: state("on"),
    [entity.angle]: state("unavailable", { min: 5, max: 120 }),
    [entity.up]: state("unavailable"),
    [entity.down]: state("unavailable"),
    [entity.left]: state("unavailable"),
    [entity.right]: state("unavailable"),
  },
  hassUrl: (value) => value,
};

const unavailable = renderCameraView({
  config,
  hass,
  dialogOpen: true,
});
assert.doesNotMatch(unavailable, /NaN/);
assert.match(unavailable, /<strong>—°<\/strong>/);
assert.match(unavailable, /data-action="angle-decrease"[^>]*disabled/);
assert.match(unavailable, /aria-label="위로 이동"/);

hass.states[entity.angle] = state("15", { min: 5, max: 120 });
for (const id of [entity.up, entity.down, entity.left, entity.right]) {
  hass.states[id] = state("unknown");
}
const available = renderCameraView({
  config,
  hass,
  dialogOpen: true,
});
assert.match(available, /<strong>15°<\/strong>/);
assert.doesNotMatch(available, /data-action="angle-decrease"[^>]*disabled/);
assert.match(available, /aria-label="위로 15도 이동"/);
assert.equal((available.match(/data-direction=/g) ?? []).length, 4);
assert.equal((available.match(/data-direction=[^>]+disabled/g) ?? []).length, 0);
assert.match(available, /data-action="privacy"/);

// privacy를 제공하지 않는 카메라(C120)는 촬영 일시 중지 행 없이 녹화 제어만 남긴다.
const { privacy_entity: _privacy, ...withoutPrivacy } = config;
const noPrivacy = renderCameraView({ config: withoutPrivacy, hass, dialogOpen: true });
assert.doesNotMatch(noPrivacy, /data-action="privacy"|촬영 일시 중지/);
assert.match(noPrivacy, /data-action="recording"/);
const { CAMERA_REQUIRED_FIELDS } = await import("../www/ha-design/ha-design-camera-card.config.js");
assert.deepEqual(CAMERA_REQUIRED_FIELDS, ["camera_entity", "recording_entity"]);

console.log("PASS camera PTZ invalid-angle, live-button and optional privacy contract");
