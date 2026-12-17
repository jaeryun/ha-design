# TV 카드 계약

## 범위와 권위

이 문서는 `ha-design-tv-card`의 구현·설정·검수 계약이다. 카드 구현의 권위 원천은 `www/ha-design/ha-design-tv-card.js`(서비스 매핑·기능 판정), `ha-design-tv-card.template.js`(화면), `ha-design-tv-card.styles.js`다. 실제 인스턴스와 엔티티 매핑은 `dashboards/ha-design-tv.yaml`, live view 배치는 `dashboards/ha-design.yaml`과 `dashboards/ha-design-inline.yaml`이 소유한다. resource의 ID, URL, 구현 SHA, cache key는 `dashboards/ha-design-tv-resource.yaml`만 소유한다.

## 연결 기기

- 거실 TV는 Home Assistant 내장 `samsungtv` 통합의 `media_player.geosil_tv_kq75qd70afxkr`(KQ75QD70AFXKR) 하나만 카드에 연결한다.
- 같은 기기의 `remote.geosil_tv_kq75qd70afxkr`는 연결하지 않는다. media_player가 끄기·볼륨·음소거·입력 전환을 모두 표준 서비스로 제공하고, remote의 고유 기능인 임의 키 전송(`remote.send_command`)은 카드 기능이 아니다.
- 사용자가 쓰지 않기로 한 TV 전력·채널 이름·조도·소리 센서는 연결하지 않는다.

## 기능 판정과 서비스

기능은 entity의 실제 `supported_features` 비트로만 판정한다. 2026-12-17 live 값은 `24381`이며 켜기(`TURN_ON`, 128)가 없다.

| 기능 | 필요 비트 | 서비스 |
|---|---|---|
| 전원 끄기 | `TURN_OFF`(256) | `media_player.turn_off` — 확인 대화상자 승인 뒤에만 호출 |
| 볼륨 한 단계 올리기/내리기 | `VOLUME_STEP`(1024) 또는 `VOLUME_SET`(4) | `media_player.volume_up` / `media_player.volume_down` |
| 음소거 전환 | `VOLUME_MUTE`(8)와 boolean `is_volume_muted` | `media_player.volume_mute`(`is_volume_muted`: 현재의 반대) |
| 입력 전환 | `SELECT_SOURCE`(2048)와 `source_list` | `media_player.select_source`(`source`: `source_list`의 값) |

- 켜기는 카드 어디에서도 매핑하지 않는다. WOL이 없는 TV는 꺼진 뒤 이 화면에서 다시 켤 수 없으므로, 끄기 확인 문구와 상세 하단 안내가 이를 알린다.
- `off`, `standby`, `unknown`, `unavailable`이면 모든 제어를 비활성화하고 서비스를 호출하지 않는다. `unknown`/`unavailable`은 badge `확인 필요`로 구분한다.
- samsungtv는 현재 입력과 볼륨 값을 보고하지 않는다. 보고되지 않은 값은 선택 상태나 숫자로 추정하지 않으며, 현재 입력과 같은 입력은 다시 요청하지 않는다.
- 요청 결과는 낙관적으로 반영하지 않는다. 다음 `hass` 상태 갱신이 표시값의 권위다.

## 화면과 접근성

- 목록은 공통 adaptive compact(hero 154px + tail 10px)이며 카드 전체가 상세 native `dialog`를 여는 단일 진입점이다. hero는 삼성 공식 QD70 라이프스타일 이미지(`images.samsung.com` `534e1879-…` 1248×832 JPG)를 기본값으로 쓰고 `hero_image`로 바꿀 수 있다.
- 상세 순서는 전원, 볼륨·음소거, 입력 전환, 켜기 미지원 안내다. 지원하지 않는 기능의 행은 그리지 않는다.
- 모든 조작점은 44px 이상이다. 음소거는 `role="switch"`와 `aria-checked`, 입력 버튼은 `aria-pressed`를 쓴다. dialog는 Escape, backdrop, 닫기 버튼으로 닫고 launcher로 초점을 돌린다. 열린 동안 문서 스크롤을 잠근다.
- Sections 기본 `columns: 6`, 범위 `4–12`이며 배포 YAML은 `columns: 6`, `rows: auto`를 명시한다.

## 회귀 검사

```sh
node tools/tv-card-test.mjs
node tools/tv-deployment-test.mjs
node tools/non-light-feature-coverage-test.mjs
node tools/sections-resize-contract-test.mjs
```

`tools/tv-card-test.mjs`는 live 속성으로 기능 판정과 서비스 매핑(켜기 미매핑, 꺼짐·확인 필요 차단, source_list 외 입력 거부)을 검사한다. `tools/tv-interaction-test.html`은 mock HA로 상세 열기·닫기, 볼륨·음소거·입력 전환 호출, 끄기 확인 취소/승인, 꺼짐·확인 필요 비활성화, 켜기 미제공을 검증하는 브라우저 표면이다. 실제 HA QA에서는 TV 상태를 바꾸는 서비스를 호출하지 않고 렌더링·비활성 상태·서비스 스키마만 확인한다.
