/**
 * 기본 화면과 훈련 조작.
 * @namespace ui
 */
const fighters = [
  [
    '박형석',
    'COPY',
    '카피',
    '가드한 상대 기술을 다음 Q로 한 번 재현한다.',
    '스트레이트',
    '내려차기',
    '정권지르기',
    '무의식',
  ],
  [
    '이진성',
    'BOXING',
    '금성탕지',
    '타격 피해 45% 감소 · 그래플링 피해 60% 증가',
    '잽',
    '보디 훅',
    '어퍼컷',
    '속도의 경지',
  ],
  [
    '바스코',
    'MUAY THAI',
    '러너스 하이',
    '체력 35% 이하에서 공격력 +15%, 이동 속도 +20%. 네 기술이 강화된다.',
    '팔꿈치 찍기',
    '로킥',
    '플라잉 니킥',
    '압축 로우킥',
  ],
  [
    '진호빈',
    'GRAPPLING',
    '천량의 악력',
    '밀착 거리에서 E와 D 메치기로 상대의 가드를 뚫는다.',
    '붙잡기 (홀드)',
    '다리 걸기',
    '업어치기',
    '진무진 씨름',
  ],
  [
    '홍재열',
    'SYSTEMA',
    '시스테마',
    '서로 다른 Q·W·E를 자유롭게 연결한다. 가까이에서 D를 맞히면 4초간 쌍파이프로 전환한다.',
    '주먹',
    '팔꿈치',
    '엇박 타격',
    '칼리 아르니스',
  ],
  [
    '김기명',
    'MMA',
    '죽일 각오',
    '쓰러지면 50% 확률로 최대 체력의 10%로 부활한다. 부활할 때마다 확률이 10%p 감소한다.',
    '훅 (3회)',
    '회전 발차기',
    '메치기',
    '극복의 경지',
  ],
  [
    '권지태',
    'POWER',
    '빅딜의 검',
    '체력이 낮아질수록 넉백과 경직이 줄어든다. 넘어뜨리는 기술의 피해를 절반으로 줄인다.',
    '강펀치',
    '몸 부딪치기',
    '제압',
    '복싱',
  ],
  [
    '왕오춘',
    'RUSH',
    '무통증',
    '라운드 시작 시 방어력 100%. 타격이 적중할 때마다 5%p 낮아진 방어력으로 피해를 받는다.',
    '맹수의 습격',
    '광란의 할퀴기',
    '아이키도',
    '마운트',
  ],
];
const fighterColors = [
  '#58e5ae',
  '#80afff',
  '#ffae57',
  '#dc9bf4',
  '#f7d785',
  '#bb93ff',
  '#e98b70',
  '#e86a7e',
];
/**
 * 문서에서 지정한 ID의 요소를 찾는다.
 * @name el
 * @memberof ui
 * @static
 * @function
 * @param {string} id - 요소 ID
 * @returns {(HTMLElement|null)} 문서 요소
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
const el = (id) => document.getElementById(id);
let selected = 0,
  opponent = 1,
  playing = false,
  training = false;
let aiDifficulty = 'hard';
/**
 * 선택한 두 캐릭터의 초상화와 기술 및 대전 미리보기를 갱신한다.
 * @name choose
 * @memberof ui
 * @static
 * @function
 * @param {number} id - 파이터 명단의 0 기반 번호
 * @param {number} [enemy=(id+1)%fighters.length] - 상대 캐릭터 번호
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
function choose(id, enemy = (id + 1) % fighters.length) {
  if (playing) return;
  selected = id;
  opponent = enemy;
  document.documentElement.style.setProperty('--player', fighterColors[id]);
  document.documentElement.style.setProperty('--enemy', fighterColors[opponent]);
  document.querySelectorAll('.card').forEach(
    /**
     * 각 카드에 선택 여부를 접근성 속성으로 표시한다.
     * @name markSelection
     * @memberof ui
     * @static
     * @function
     * @param {HTMLElement} fighterCard - 선택 카드
     * @param {number} i - 처리 중인 항목의 순서
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (fighterCard, i) => fighterCard.setAttribute('aria-pressed', i === id),
  );
  document.querySelector('.details small').textContent = id === 4 ? 'STYLE' : 'PASSIVE';
  const data = fighters[id];
  el('pass').textContent = data[2];
  el('desc').textContent = data[3];
  el('cmd').replaceChildren(
    ...data.slice(4).map(
      /**
       * 기술 이름과 입력 키를 담은 요소를 생성한다.
       * @name createSkillTag
       * @memberof ui
       * @static
       * @function
       * @param {string} s - 그릴 문자열
       * @param {number} i - 처리 중인 항목의 순서
       * @returns {HTMLElement} 문서 요소
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (s, i) => {
        const item = document.createElement('span');
        item.innerHTML = '<kbd>' + 'QWED'[i] + '</kbd>' + s;
        return item;
      },
    ),
  );
  drawPortrait(el('face1'), id);
  drawPortrait(el('face2'), opponent);
  el('p1').textContent = data[0];
  el('p2').textContent = fighters[opponent][0];
  if (training) {
    resetPractice();
    return;
  }
  demoFight(selected, opponent);
  updateHUD(el('h1').max, el('h2').max, 60, 0, 0, 1, '');
  el('round').textContent = 'ARCADE MODE';
  el('score').textContent = '1 PLAYER  /  VS CPU';
  el('go').textContent = '대전 시작　▶';
}
/**
 * 체력과 경기 시간 및 점수를 훈련 여부에 맞게 갱신한다.
 * @name updateHUD
 * @memberof ui
 * @static
 * @function
 * @param {number} leftHealth - 왼쪽 체력
 * @param {number} rightHealth - 오른쪽 체력
 * @param {number} secondsLeft - 남은 초
 * @param {number} leftWins - 왼쪽 승수
 * @param {number} rightWins - 오른쪽 승수
 * @param {number} roundNumber - 라운드 번호
 * @param {string} roundMessage - 라운드 안내 문구
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
window.updateHUD = (
  leftHealth,
  rightHealth,
  secondsLeft,
  leftWins,
  rightWins,
  roundNumber,
  roundMessage,
) => {
  el('h1').value = leftHealth;
  el('h2').value = rightHealth;
  if (training) {
    el('clock').textContent = '∞';
    el('round').textContent = 'TRAINING';
    el('score').textContent = '';
    el('message').textContent = roundMessage || '';
    return;
  }
  el('clock').textContent = String(secondsLeft).padStart(2, '0');
  el('round').textContent = 'ROUND 0' + roundNumber;
  el('score').textContent = 'P1　' + leftWins + '　:　' + rightWins + '　CPU';
  el('message').textContent = roundMessage || '';
};
/**
 * 승패 문구를 표시하고 재대전과 선택 버튼을 복원한다.
 * @name finishFight
 * @memberof ui
 * @static
 * @function
 * @param {boolean} won - 로컬 플레이어 승리 여부
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
window.finishFight = (won) => {
  playing = false;
  el('train').disabled = false;
  el('message').textContent = won ? 'YOU WIN' : 'YOU LOSE';
  el('go').textContent = '다시 대전　▶';
  document.querySelectorAll('.card').forEach(
    /**
     * 캐릭터 카드의 잠금을 해제한다.
     * @name unlockAfterFight
     * @memberof ui
     * @static
     * @function
     * @param {HTMLElement} fighterCard - 선택 카드
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (fighterCard) => (fighterCard.disabled = false),
  );
};
fighters.forEach(
  /**
   * 명단의 각 파이터에 대해 초상화 버튼을 추가한다.
   * @name createFighterCard
   * @memberof ui
   * @static
   * @function
   * @param {Array} data - 파이터 정보 행
   * @param {number} i - 처리 중인 항목의 순서
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  (data, i) => {
    const b = document.createElement('button');
    b.className = 'card';
    b.style.setProperty('--tint', fighterColors[i]);
    b.innerHTML = '<canvas width="128" height="96"></canvas><footer><b>' + data[0] + '</b></footer>';
    /**
     * 클릭한 카드의 파이터를 선택한다.
     * @name chooseCard
     * @memberof ui
     * @static
     * @function
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    b.onclick = () => choose(i);
    el('roster').append(b);
    drawPortrait(b.firstChild, i);
  },
);
/**
 * 시작 버튼으로 진행 중인 경기를 끝내거나 새 경기를 시작한다.
 * @name toggleFight
 * @memberof ui
 * @static
 * @function
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
el('go').onclick = () => {
  if (training) togglePractice();
  if (playing) {
    stopFight();
    playing = false;
    el('train').disabled = false;
    document.querySelectorAll('.card').forEach(
      /**
       * 경기 종료 시 카드를 활성화한다.
       * @name unlockOnExit
       * @memberof ui
       * @static
       * @function
       * @param {HTMLElement} fighterCard - 선택 카드
       * @returns {void} 별도의 반환값 없음
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (fighterCard) => (fighterCard.disabled = false),
    );
    choose(selected);
    return;
  }
  playing = true;
  el('train').disabled = true;
  document.querySelectorAll('.card').forEach(
    /**
     * 경기 시작 시 카드를 비활성화한다.
     * @name lockOnStart
     * @memberof ui
     * @static
     * @function
     * @param {HTMLElement} fighterCard - 선택 카드
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (fighterCard) => (fighterCard.disabled = true),
  );
  el('go').textContent = '대전 나가기';
  startFight(selected, opponent, aiDifficulty);
  el('go').blur();
};
/**
 * 기본 조작법 창을 연다.
 * @name openGuide
 * @memberof ui
 * @static
 * @function
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
el('help').onclick = () => el('guide').showModal();
choose(0);
/**
 * 현재 훈련 설정으로 체력과 누적 피해 표시를 초기화한다.
 * @name resetPractice
 * @memberof ui
 * @static
 * @function
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
function resetPractice() {
  el('readout').textContent = '';
  startPractice(selected, opponent, el('behavior').value, Number(el('low').value));
}
/**
 * 훈련장 진입과 퇴장을 전환한다.
 * @name togglePractice
 * @memberof ui
 * @static
 * @function
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
function togglePractice() {
  training = !training;
  el('tools').hidden = !training;
  el('train').textContent = training ? '훈련 종료' : '훈련장';
  document.querySelector('.location').textContent = training
    ? '◆　TRAINING ROOM　/　재원 체육관'
    : '◆　STAGE 01　/　서울 뒷골목';
  document.querySelector('.right i').textContent = training ? '더미' : 'CPU';
  choose(selected);
}
el('train').onclick = togglePractice;
/**
 * 더미 행동을 갱신하고 선택 상자의 포커스를 해제한다.
 * @name changeDummy
 * @memberof ui
 * @static
 * @function
 * @param {Event} e - 수신 이벤트
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
el('behavior').onchange = (e) => {
  setDummyMode(e.target.value);
  e.target.blur();
};
el('reset').onclick = el('low').onchange = resetPractice;
/**
 * 기술 적중 시 가드 결과 또는 피해량을 표시한다.
 * @name showPracticeHit
 * @memberof ui
 * @static
 * @function
 * @param {string} name - 이름 또는 동작 식별자
 * @param {number} damage - 적용된 피해량
 * @param {boolean} blocked - 가드로 막았는지 여부
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
window.showPracticeHit = (name, damage, blocked) => {
  el('readout').textContent = name + '　·　' + (blocked ? '가드됨' : '피해 ' + damage);
};
window.addEventListener(
  'keydown',
  /**
   * 훈련 중 R 키로 연습 상태를 재설정한다.
   * @name resetWithKey
   * @memberof ui
   * @static
   * @function
   * @param {Event} e - 수신 이벤트
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  (e) => {
    if (training && e.code === 'KeyR' && !e.repeat && !el('guide').open) resetPractice();
  },
);
