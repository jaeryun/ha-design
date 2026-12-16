import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const cardPath = `${root}/www/ha-design/ha-design-cold-storage-card.js`;
const dashboardPath = `${root}/dashboards/ha-design-cold-storage.yaml`;
const configPath = `${root}/www/ha-design/ha-design-cold-storage-card.config.js`;
const resourcePath = `${root}/dashboards/ha-design-cold-storage-resource.yaml`;

const [card, config, dashboard, resource] = await Promise.all([
  readFile(cardPath, "utf8"),
  readFile(configPath, "utf8"),
  readFile(dashboardPath, "utf8"),
  readFile(resourcePath, "utf8"),
]);

assert.match(card, /renderDeviceCompact\(\{/);
assert.match(card, /customElements\.define\("ha-design-cold-storage-card"/);
assert.match(card, /role="dialog"|<dialog/);
assert.match(card, /data-action="quick-cool"/);
assert.match(card, /data-action="quick-freeze"/);
assert.match(card, /data-action="target-temperature"/);
assert.match(card, /data-target-entity=/);
assert.match(card, /callService\("switch",\s*state\.state === "on" \? "turn_off" : "turn_on"/);
assert.match(card, /callService\("number",\s*"set_value",\s*\{\s*entity_id: button\.dataset\.targetEntity,\s*value,/);
assert.match(card, /callService\("select",\s*"select_option"/);
assert.match(card, /window\.confirm\(`목표 온도를/);
assert.match(card, /doorUncertain/);
assert.match(card, /quickCoolAvailable/);
assert.match(card, /quickFreezeAvailable/);
assert.match(card, /modeAvailable/);
assert.match(card, /!\["on", "off"\]\.includes\(state\.state\)/);
assert.match(card, /attributes\?\.min/);
assert.match(card, /attributes\?\.max/);
assert.match(card, /attributes\?\.step/);
assert.match(card, /Math\.min\(maximum, Math\.max\(minimum, snapped\)\)/);
assert.match(card, /door_entities/);
assert.match(card, /section_title/);
assert.match(card, /summary_label/);
assert.match(card, /has-photo/);
assert.match(card, /hero_fit/);
assert.match(card, /hero_variant/);
assert.match(card, /hero_product_image/);
assert.match(card, /model_name/);
assert.match(card, /power_entity/);
assert.match(card, /energy_entity/);
assert.match(card, /energy_difference_entity/);
assert.match(card, /power_energy_entity/);
assert.match(card, /energy_saved_entity/);
// LocalThings는 power_energy·energy_saved를 누적 total_increasing 센서로 제공한다.
// 카드와 편집기는 이 두 지표를 누적값으로 표시해야 한다.
assert.match(card, /key: "power_energy_entity", label: "누적 전력 에너지"/);
assert.match(card, /key: "energy_saved_entity", label: "누적 절약 에너지"/);
assert.match(config, /power_energy_entity: "누적 전력 에너지"/);
assert.match(config, /energy_saved_entity: "누적 절약 에너지"/);

assert.equal(
  (dashboard.match(/type:\s+custom:ha-design-cold-storage-card/g) ?? []).length,
  2,
  "dashboard must include refrigerator and kimchi refrigerator cards",
);
assert.match(dashboard, /kind:\s+refrigerator/);
assert.match(dashboard, /kind:\s+kimchi/);
assert.match(dashboard, /title:\s+냉장고/);
assert.match(dashboard, /title:\s+김치냉장고/);
assert.match(dashboard, /binary_sensor\.jubang_gimcinaengjanggo_door/);
assert.match(dashboard, /entity:\s+sensor\.jubang_naengjanggo_fridge_temperature/);
assert.match(dashboard, /target_entity:\s+number\.jubang_naengjanggo_fridge_temperature/);
assert.match(dashboard, /entity:\s+sensor\.jubang_naengjanggo_freezer_temperature/);
assert.match(dashboard, /target_entity:\s+number\.jubang_naengjanggo_freezer_temperature/);
assert.match(dashboard, /quick_cool_entity:\s+switch\.jubang_naengjanggo_power_cool/);
assert.match(dashboard, /quick_freeze_entity:\s+switch\.jubang_naengjanggo_power_freeze/);
for (const [key, entityId] of [
  ["power_entity", "sensor.jubang_naengjanggo_power"],
  ["energy_entity", "sensor.jubang_naengjanggo_energy"],
  ["power_energy_entity", "sensor.jubang_naengjanggo_power_energy_total"],
  ["energy_saved_entity", "sensor.jubang_naengjanggo_energy_saved_total"],
  ["power_entity", "sensor.jubang_gimcinaengjanggo_power"],
  ["energy_entity", "sensor.jubang_gimcinaengjanggo_energy"],
  ["power_energy_entity", "sensor.jubang_gimcinaengjanggo_power_energy_total"],
  ["energy_saved_entity", "sensor.jubang_gimcinaengjanggo_energy_saved_total"],
]) {
  assert.match(dashboard, new RegExp(`${key}:\\s+${entityId.replaceAll(".", "\\.")}$`, "m"));
}
// SmartThings 구간 증분 센서는 LocalThings에 없다. energy_difference는 미제공이다.
assert.doesNotMatch(dashboard, /energy_difference_entity/);
assert.doesNotMatch(dashboard, /sensor\.jubang_(?:gimci)?naengjanggo_(?:energy_difference|power_energy|energy_saved)$/m);
assert.match(dashboard, /RF60DB9KF201/);
assert.match(dashboard, /RQ33DB74D2AP/);
assert.match(dashboard, /d39cafbb-2526-4a00-b951-f25976215348/);
assert.match(dashboard, /b6b97f03-4ec1-4d52-bca6-2c6fe779a34f/);
assert.equal(
  (dashboard.match(/hero_variant:\s+studio/g) ?? []).length,
  2,
  "both cards must use the approved Warm Studio hero",
);
assert.doesNotMatch(
  dashboard,
  /C20260313000058\/58257\/e433fcfd/,
  "approved Warm Studio must not use the rejected kitchen composite",
);

assert.match(resource, /^type:\s+module$/m);
assert.match(resource, /ha-design-cold-storage-card\.js\?v=/);

console.log("PASS cold-storage deployment contract");
