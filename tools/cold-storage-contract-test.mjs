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
// LocalThings 신규 기능 매핑. 진단·비활성·값 없는 항목(연결 모드, 마지막 응답, 선반 수, 알람 코드,
// 펌웨어, 자가 점검 오류, 야간 조명 시각)은 카드에 연결하지 않는다.
for (const [key, entityId] of [
  ["cabinet_light_entity", "switch.jubang_naengjanggo_cabinet_light"],
  ["cabinet_brightness_entity", "select.jubang_naengjanggo_cabinet_brightness"],
  ["brighten_gradually_entity", "switch.jubang_naengjanggo_brighten_gradually"],
  ["night_light_entity", "switch.jubang_naengjanggo_night_lighting_schedule"],
  ["night_brightness_entity", "select.jubang_naengjanggo_night_brightness"],
  ["sound_entity", "switch.jubang_naengjanggo_sound"],
  ["door_alarm_entity", "select.jubang_naengjanggo_door_alarm"],
  ["ai_energy_entity", "select.jubang_naengjanggo_ai_energy_mode_level"],
  ["self_check_status_entity", "sensor.jubang_naengjanggo_self_check_status"],
  ["self_check_result_entity", "sensor.jubang_naengjanggo_self_check_result"],
  ["self_check_button_entity", "button.jubang_naengjanggo_start_self_check"],
  ["sound_entity", "switch.jubang_gimcinaengjanggo_sound"],
  ["self_check_status_entity", "sensor.jubang_gimcinaengjanggo_self_check_status"],
  ["self_check_result_entity", "sensor.jubang_gimcinaengjanggo_self_check_result"],
  ["self_check_button_entity", "button.jubang_gimcinaengjanggo_start_self_check"],
  ["mode_entity", "select.jubang_naengjanggo_flex_zone_mode"],
]) {
  assert.match(dashboard, new RegExp(`${key}:\\s+${entityId.replaceAll(".", "\\.")}$`, "m"));
}
for (const zone of ["sangkan", "jungkan", "hakan"]) {
  assert.match(dashboard, new RegExp(`mode_entity:\\s+select\\.jubang_gimcinaengjanggo_${zone}_storage_mode$`, "m"));
  assert.match(dashboard, new RegExp(`ripening_status_entity:\\s+sensor\\.jubang_gimcinaengjanggo_${zone}_ripening_status$`, "m"));
  assert.match(dashboard, new RegExp(`ripening_remaining_entity:\\s+sensor\\.jubang_gimcinaengjanggo_${zone}_ripening_time_remaining$`, "m"));
}
assert.match(dashboard, /- binary_sensor\.jubang_gimcinaengjanggo_sangkan_open$/m);
assert.doesNotMatch(
  dashboard,
  /_(?:connection_mode|last_response|rack_count|alarm_code|firmware_update_available|self_check_error)\b|time\.jubang_/,
);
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
