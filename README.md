# LOOKISM · THE FIGHTER 개발판

배포 버전 75 · 커밋 `c12372387bea10a30720e57b43db46cb1a1585c0`

## 원본과 재구성 범위

저장소에는 별도 프런트엔드 `src/`가 없었습니다. 개발자가 직접 편집하던 `dist/`의 HTML, CSS, 일반 JavaScript와 이미지, 폰트를 이 패키지의 `src/`로 재구성했습니다. 원본의 함수 동작과 스크립트 순서를 유지하며 들여쓰기, 변수명, 한국어 JSDoc을 정리했습니다. 조작법 닫기 버튼의 인라인 코드도 이름이 있는 이벤트 처리기로 옮겼습니다.

기존 `server/api.mjs`는 `src/server/api.mjs`에서 편집합니다. 빌드 코드에 들어 있던 HTTP 요청 처리는 `src/server/worker.mjs`로 분리했습니다. 두 파일과 리소스 테이블은 빌드할 때 하나의 Worker로 결합됩니다. 로컬 실행용 SQLite 연결과 빌드 절차는 이 개발판에서 구성했습니다. 기존 테스트와 DB 마이그레이션, 리소스 파일은 원본 그대로입니다. 배포용 번들, 실제 사용자 데이터, 인증 정보, Git 이력은 포함하지 않습니다.

## 75버전에서 확인할 곳

- 이진성의 위빙 연출은 `boxerPose`, 잽 준비 동작은 `previewAttack`과 `drawWindup`, 참가자 이동은 `drawGuestFrame`에서 처리합니다. 체력과 타격 판정은 방장이 결정합니다.
- `src/network/online.js`의 `sendCombatEvent`는 공격과 피격을 우선 전송합니다. `src/server/api.mjs`는 늦게 도착한 상태가 새 상태를 덮어쓰지 않도록 순번을 검사합니다.
- 지연 테스트는 모의 통신 환경에서 수행합니다. 실제 인터넷에서의 입력 지연은 연결 방식과 기기에 따라 달라집니다.

## 빠른 실행

Node.js 24 LTS와 함께 설치된 npm을 사용합니다. 압축을 푼 뒤 `package.json`이 있는 LOOKISM 폴더에서 실행하세요. 게임 실행, 빌드, 테스트는 Node 내장 모듈만 사용합니다. 사전 패키지 설치가 필요 없습니다.

### Linux

압축을 푼 상위 폴더에서 터미널을 엽니다.

```bash
cd LOOKISM
node --version
npm run build
npm test
npm start
```

### Windows PowerShell

파일 탐색기에서 ZIP을 모두 추출한 뒤 상위 폴더에서 PowerShell을 엽니다.

```powershell
Set-Location .\LOOKISM
node --version
npm.cmd run build
npm.cmd test
npm.cmd start
```

두 환경 모두 브라우저에서 [로컬 게임 열기](http://127.0.0.1:8787/)로 접속합니다. 서버를 종료하려면 Ctrl+C를 누르세요. 소스를 수정하면 서버를 종료하고 다시 시작한 뒤 브라우저를 새로 고칩니다. `src/index.html`은 빌드 후의 경로를 사용하므로 서버로 실행하세요.

포트가 사용 중이면 Linux에서는 `PORT=9090 npm start`, PowerShell에서는 `$env:PORT=9090`을 입력하고 `npm.cmd start`를 실행하세요. 브라우저의 포트도 9090으로 변경합니다.

## 파일을 찾는 법

| 경로 | 수정할 내용 |
| --- | --- |
| `src/game/engine.js` | 전투 수치, 입력, 판정, AI, 카메라, 상태 송수신 |
| `src/render/fighters.js` | 파이터 관절과 스프라이트 캐시, 기술별 자세 |
| `src/render/portraits.js` | 캐릭터 초상화와 대체 그림 |
| `src/render/stage.js`, `dojo.js` | 밤 거리와 훈련장 |
| `src/ui/arenas.js` | 5개 전장의 이미지 분할, 추첨, 효과음과 전투 전환 |
| `src/ui/menu.js`, `ui.js` | 타이틀, F키 상세 정보, 훈련과 HUD |
| `src/ui/fight-view.js`, `fullscreen.js` | 일시정지와 전체 화면 |
| `src/network/online.js` | 매칭, 연결 협상, 데이터 채널과 중계 |
| `src/server/` | 방 API와 Worker 요청 처리 |
| `src/assets/`, `src/styles/` | 원본 그림, 폰트와 라이선스, CSS |
| `scripts/build.mjs`, `scripts/local.mjs` | 배포 파일 조립과 로컬 서버 |
| `drizzle/` | 방과 빠른 매칭 데이터베이스 스키마 |
| `tests/two-clients.cjs` | 원본 두 클라이언트 통합 테스트 |

예를 들어 바스코를 조정하려면 엔진에서 `runnersHigh`, `movementRate`, `activeMove.runner`를 검색하세요. 기본 수치는 `skillStats[2]`입니다. 두 번째 인덱스 0부터 3은 Q, W, E, D입니다. 각 행의 여섯 값은 사거리, 기본 피해, 준비 시간, 회복 시간, 전진 거리, 판정 높이입니다. 기술 수치와 선택창 설명은 별도로 관리하므로 함께 확인하세요.

## 빌드와 서버

- `npm run build`는 `dist/`를 지우고 다시 만듭니다. 기존 테스트가 읽는 `server/api.mjs`도 덮어씁니다. 편집할 파일은 `src/`와 `scripts/`에 있습니다.
- 브라우저용 스크립트는 HTML 순서대로 로드하는 일반 스크립트입니다. 각 기능 폴더의 파일은 빌드 시 같은 출력 폴더로 복사되므로 파일 이름이 겹치지 않게 하세요.
- `dist/server/index.js`는 정적 리소스와 방 API가 들어간 Worker입니다. 클라우드 환경에서는 DB 바인딩 이름을 `DB`로 지정하고 SQL 마이그레이션을 번호순으로 적용합니다. `.openai/hosting.json`은 기존 사이트의 설정입니다. 별도 사이트를 만들 때에는 그 사이트의 설정으로 교체하세요. 로컬 명령은 배포하지 않습니다.
- 로컬 서버는 127.0.0.1에서만 요청을 받습니다. 시작할 때 SQL을 메모리 SQLite에 적용하고 종료 시 방 정보를 폐기합니다. 브라우저 창 두 개로 같은 주소를 열어 방 생성과 참가를 확인할 수 있습니다. WebRTC 직접 연결은 네트워크 환경에 따라 중계로 전환될 수 있습니다.

## API 문서

압축을 모두 풀고 `docs/api/index.html`을 브라우저에서 열면 됩니다. 왼쪽이나 오른쪽 탐색 목록의 engine, fighters, arenas, online 등에서 기능별 항목과 소스 위치를 찾을 수 있습니다. 문서에 표시되는 정적 이름은 탐색을 위한 분류입니다. 내부 함수가 모두 전역 API로 공개되는 것은 아닙니다.

문서 갱신 시에만 인터넷에서 JSDoc 4.0.5와 의존성을 설치합니다. Linux는 `npm install` 후 `npm run docs`, PowerShell은 `npm.cmd install` 후 `npm.cmd run docs`를 실행하세요. `jsdoc.json`에서 소스 범위와 출력 위치를 지정합니다. 그대로 보존한 테스트와 생성 파일은 주석 작성 대상에서 제외했습니다.

## 검증 기록

Linux, Node.js 24.24.0에서 원본 통합 테스트를 실행했습니다. 편도 지연 20·100·220ms, 패킷 손실과 순서 뒤바뀜 이후의 중계 전환, 매칭 취소, 상대 이탈, 늦은 프레임 처리를 확인했습니다. 추가로 HTTP 리소스와 방 생성부터 공통 전장 결정 및 퇴장까지 확인했습니다. 8명 × 기술 4종 × 시점 3개의 공격 동작과 배경 2종은 원본과 캔버스 호출 기록을 대조했습니다. 실제 브라우저 화면 및 Windows 실행은 검증하지 못했습니다.

원본 테스트 SHA-256은 `b9da0f713da71f2dfd1153d38d9e7d2944d522235b21d1c73545bc937a0b3c54`입니다.
