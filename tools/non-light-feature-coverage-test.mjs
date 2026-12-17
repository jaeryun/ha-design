// 비조명 카드의 entity coverage 계약.
//
// `tools/non-light-registry-snapshot.json`은 카드 인스턴스별로 live entity registry에서
// 감사한 entity 목록을 담는다. 새 카드나 도메인을 추가할 때는 live registry에서 그 카드가
// 쓰는 entity를 감사해 snapshot 항목을 추가하고, 도메인 선언 파일과 두 dashboard 사본의
// entity 집합이 snapshot과 정확히 일치하게 맞춘다.
// 규칙과 소유권은 `docs/contracts/shared.md`의 검증 절에 있다.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (path) => readFile(`${root}/${path}`, "utf8");
const snapshot = JSON.parse(await read("tools/non-light-registry-snapshot.json"));

const viewMappings = [
  ["climate", "dashboards/ha-design-climate.yaml"],
  ["curtain", "dashboards/ha-design-curtain.yaml"],
  ["cold-storage", "dashboards/ha-design-cold-storage.yaml"],
  ["washer", "dashboards/ha-design-washer.yaml"],
  ["camera", "dashboards/ha-design-camera.yaml"],
  ["air-purifier", "dashboards/ha-design-air-purifier.yaml"],
  ["temp-humidity", "dashboards/ha-design-temp-humidity.yaml"],
  ["tv", "dashboards/ha-design-tv.yaml"],
];
const sharedDashboardPaths = ["dashboards/ha-design.yaml", "dashboards/ha-design-inline.yaml"];
const entityPattern = /\b(?:binary_sensor|button|camera|climate|cover|event|media_player|number|remote|select|sensor|switch|time)\.[A-Za-z0-9_]+\b/g;
const entitiesIn = (source) => new Set(source.match(entityPattern) ?? []);
const meaningful = (card) => card.entities
  .filter(({ disabled_by, classification }) => !disabled_by && !classification)
  .map(({ entity_id }) => entity_id);

const [sharedDashboards, domainDashboards] = await Promise.all([
  Promise.all(sharedDashboardPaths.map(async (path) => [path, await read(path)])),
  Promise.all(viewMappings.map(async ([view, path]) => [view, path, await read(path)])),
]);

assert.equal(snapshot.find(({ view }) => view === "washer").entities.filter(({ disabled_by, classification }) => !disabled_by && !classification).length, 21, "washer coverage must retain all 21 audited entities");
const expectedByView = new Map();
for (const card of snapshot) {
  const entities = expectedByView.get(card.view) ?? new Set();
  meaningful(card).forEach((entityId) => entities.add(entityId));
  expectedByView.set(card.view, entities);
}
for (const [view, path, domainDashboard] of domainDashboards) {
  const actual = entitiesIn(domainDashboard);
  assert.deepEqual(actual, expectedByView.get(view), `${path} must match the registry-derived entity set`);
}

for (const [sharedPath, sharedDashboard] of sharedDashboards) {
  const sharedEntities = entitiesIn(sharedDashboard);
  const domainEntities = new Set(domainDashboards.flatMap(([, , source]) => [...entitiesIn(source)]));
  assert.deepEqual(sharedEntities, domainEntities, `${sharedPath} must mirror all domain dashboard entity mappings`);
}

const classifications = snapshot.flatMap(({ entities }) => entities.filter(({ classification }) => classification));
assert.deepEqual(
  new Set(classifications.filter(({ classification }) => classification === "duplicate-climate-power-switch").map(({ entity_id }) => entity_id)),
  new Set(["switch.geosil_eeokeon_power", "switch.anbang_eeokeon_power"]),
);
assert.ok(classifications.every(({ disabled_by, classification }) => classification !== "integration-disabled-curtain-link-quality" || disabled_by === "integration"));
// live HA에서 unavailable인 카메라 엔티티는 카드에서 참조하지 않는다.
assert.deepEqual(
  new Set(classifications.filter(({ classification }) => classification === "unavailable-in-live-ha").map(({ entity_id }) => entity_id)),
  new Set([
    "binary_sensor.geosil_geosilkamera_kamera1_person_detection",
    "switch.agikamera_privacy",
    "binary_sensor.agi_agikamera_cell_motion_detection",
    "binary_sensor.agi_agikamera_person_detection",
  ]),
);
// TV는 켜기(WOL)를 지원하지 않는다. media_player가 끄기·볼륨·음소거·입력을 모두 제공하므로 remote는 쓰지 않는다.
assert.deepEqual(
  snapshot.find(({ view }) => view === "tv").entities.map(({ entity_id, classification }) => [entity_id, classification]),
  [
    ["media_player.geosil_tv_kq75qd70afxkr", null],
    ["remote.geosil_tv_kq75qd70afxkr", "tv-remote-covered-by-media-player"],
  ],
);
console.log("PASS exhaustive non-light feature coverage contract");
