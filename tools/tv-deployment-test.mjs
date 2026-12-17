import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (path) => readFile(`${root}/${path}`, "utf8");

const [dashboard, inlineDashboard, standalone, resource] = await Promise.all([
  read("dashboards/ha-design.yaml"),
  read("dashboards/ha-design-inline.yaml"),
  read("dashboards/ha-design-tv.yaml"),
  read("dashboards/ha-design-tv-resource.yaml"),
]);

const livingRoom = (yaml) => {
  const start = yaml.indexOf("    path: living-room");
  assert.notEqual(start, -1, "living room view is missing");
  const next = yaml.indexOf("\n  - title:", start);
  return yaml.slice(start, next === -1 ? yaml.length : next);
};

for (const config of [dashboard, inlineDashboard]) {
  assert.match(livingRoom(config), /type:\s*custom:ha-design-tv-card/, "TV card must live in the living room view");
  assert.equal((config.match(/type:\s*custom:ha-design-tv-card/g) ?? []).length, 1);
}

const tvCard = (yaml) => {
  const start = yaml.indexOf("- type: custom:ha-design-tv-card");
  const next = yaml.indexOf("- type:", start + 1);
  return yaml.slice(start, next === -1 ? yaml.length : next);
};

for (const config of [tvCard(livingRoom(dashboard)), tvCard(livingRoom(inlineDashboard)), tvCard(standalone)]) {
  assert.match(config, /type:\s*custom:ha-design-tv-card\n\s+grid_options:\n\s+columns:\s*6\n\s+rows:\s*auto/);
  assert.match(config, /entity:\s*media_player\.geosil_tv_kq75qd70afxkr$/m);
  assert.match(config, /model_name:\s*KQ75QD70AFXKR$/m);
  // 사용자가 쓰지 않기로 한 TV 전력·채널 이름·조도·소리 센서와 remote는 연결하지 않는다.
  assert.doesNotMatch(config, /remote\.geosil_tv|sensor\.geosil_tv|turn_on|hdmi_entity/);
}

assert.doesNotMatch(standalone, /^\s*(?:views|path):/m, "TV declaration must not define a device-type view");

assert.match(resource, /^type:\s*module$/m);
assert.match(resource, /^id:\s*43851c35df9b48538f780da2f385e0ff$/m);
assert.match(
  resource,
  /^url:\s*https:\/\/cdn\.jsdelivr\.net\/gh\/jaeryun\/ha-design@[0-9a-f]{40}\/www\/ha-design\/ha-design-tv-card\.js\?v=tv-\d{8}-\d+$/m,
);

console.log("PASS TV deployment configuration");
