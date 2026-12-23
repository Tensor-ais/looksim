/**
 * 메인 메뉴와 캐릭터 선택.
 * @namespace menu
 */
/**
 * 메뉴와 프로필을 생성하고 화면별 이벤트를 연결한다.
 * @name initializeMenu
 * @memberof menu
 * @static
 * @function
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
(() => {
  const roster = [
    ['박형석', '카피', 'daniel', '#5ef3bb'],
    ['이진성', '복싱', 'zack', '#75b5ff'],
    ['바스코', '무에타이', 'vasco', '#ffb05e'],
    ['진호빈', '그래플링', 'vin', '#db92f2'],
    ['홍재열', '시스테마', 'jay', '#f7d785'],
    ['김기명', '종합격투기', 'jake', '#bb93ff'],
    ['권지태', '빅딜의 검', 'kwon', '#e98b70'],
    ['왕오춘', '근접 압박', 'olly', '#e86a7e'],
  ];
  const panel = document.createElement('section');
  panel.className = 'arcade-screen';
  panel.setAttribute('aria-label', 'LOOKISM 메뉴');
  document.body.append(panel);
  const backdrop = document.createElement('canvas');
  backdrop.className = 'arcade-backdrop';
  backdrop.width = 640;
  backdrop.height = 300;
  backdrop.setAttribute('aria-hidden', 'true');
  window.drawStage(backdrop.getContext('2d'), 0);
  let scene = '',
    lastKey = '';
  /**
   * 메뉴 명령과 선택값을 대전 관리자에게 전달한다.
   * @name action
   * @memberof menu
   * @static
   * @function
   * @param {string} name - 이름 또는 동작 식별자
   * @param {*} value - 명령에 따른 선택값
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function action(name, value) {
    window.arcadeAction?.(name, value);
  }
  /**
   * 파이터 번호를 초상화 상대 경로로 바꾼다.
   * @name picture
   * @memberof menu
   * @static
   * @function
   * @param {number} i - 처리 중인 항목의 순서
   * @returns {string} 생성한 문자열
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function picture(i) {
    return 'portraits/' + roster[i][2] + '-arcade.png';
  }
  /**
   * 동작 식별자를 가진 버튼 태그를 조립한다.
   * @name button
   * @memberof menu
   * @static
   * @function
   * @param {string} label - 화면에 표시할 문구
   * @param {string} event - 버튼 동작 코드
   * @param {string} [extra=''] - 추가 CSS 클래스
   * @returns {string} 생성한 문자열
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function button(label, event, extra = '') {
    return (
      '<button type="button" class="am-btn ' +
      extra +
      '" data-action="' +
      event +
      '">' +
      label +
      '</button>'
    );
  }
  /**
   * 같은 화면의 중복 생성을 막고 메뉴를 교체한다.
   * @name frame
   * @memberof menu
   * @static
   * @function
   * @param {string} view - 메뉴 화면 코드
   * @param {string} key - 중복 렌더링 방지 키
   * @param {string} content - 본문 HTML
   * @returns {boolean} 조건의 충족 여부
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function frame(view, key, content) {
    if (!panel.hidden && scene === view && lastKey === key) return false;
    if (view !== 'select') profile.close();
    scene = view;
    lastKey = key;
    panel.hidden = false;
    document.body.classList.add('am-open');
    panel.innerHTML = '<div class="am-box">' + content + '<p class="am-error" role="status"></p></div>';
    panel.prepend(backdrop);
    panel.dataset.view = view;
    window.syncFullscreenButtons();
    return true;
  }
  /**
   * 전체 화면 버튼과 현재 모드 표시줄을 만든다.
   * @name bar
   * @memberof menu
   * @static
   * @function
   * @param {string} label - 화면에 표시할 문구
   * @returns {string} 생성한 문자열
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function bar(label) {
    return (
      '<div class="am-bar"><button class="fullscreen-toggle" type="button" hidden>전체 화면</button><span>' +
      label +
      '</span></div>'
    );
  }
  /**
   * 타이틀 로고와 게임 모드 버튼을 표시한다.
   * @name home
   * @memberof menu
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function home() {
    frame(
      'home',
      '',
      '<button class="fullscreen-toggle" type="button" hidden>전체 화면</button>' +
        '<div class="am-hero"><h1><img class="am-title-art" src="lookism-title.webp" alt="외모지상주의 LOOKISM" fetchpriority="high"></h1></div><nav class="am-modes" aria-label="모드 선택">' +
        button('빠른 시작', 'quick', 'am-gold') +
        button('친구와 플레이', 'friends') +
        button('AI 대전', 'ai') +
        button('훈련장', 'training') +
        button('조작법', 'guide', 'am-guide') +
        '</nav>',
    );
  }
  /**
   * 빠른 대전 탐색 중 화면을 표시한다.
   * @name searching
   * @memberof menu
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function searching() {
    frame(
      'searching',
      '',
      bar('빠른 시작') +
        '<div class="am-content ai-setup"><h2>상대 찾는 중</h2><p role="status">빠른 시작을 누른 상대를 기다리고 있어요.</p><div class="am-actions">' +
        button('취소', 'leave', 'am-sub') +
        '</div></div>',
    );
    panel.querySelector('[data-action=leave]').focus();
  }
  /**
   * 친구와 플레이할 방 생성 및 입장 화면을 표시한다.
   * @name friends
   * @memberof menu
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function friends() {
    frame(
      'friends',
      '',
      bar('친구와 플레이') +
        '<div class="am-content"><h2>방 선택</h2><div class="am-room-options"><div><h3>방 만들기</h3><p>새 방을 열고 코드를 친구에게 알려줘.</p>' +
        button('방 만들기', 'create', 'am-gold') +
        '</div><form><label for="am-code">방 참가</label><p>친구가 알려 준 방 코드를 입력해.</p><input id="am-code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" required placeholder="방 코드"><button type="submit" class="am-btn">참가</button></form></div>' +
        button('메인으로', 'leave', 'am-sub') +
        '</div>',
    );
  }
  /**
   * 대기실의 참가자별 준비 상태 행을 만든다.
   * @name playerLine
   * @memberof menu
   * @static
   * @function
   * @param {string} label - 화면에 표시할 문구
   * @param {string} state - 준비 상태 문구
   * @param {string} color - 표시 색상
   * @returns {string} 생성한 문자열
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function playerLine(label, state, color) {
    return (
      '<div class="am-player" data-ready="' +
      (state === '준비 완료') +
      '" style="--tint:' +
      color +
      '"><small>' +
      label +
      '</small><strong>' +
      state +
      '</strong></div>'
    );
  }
  /**
   * 방 코드와 양측 준비 상태를 표시한다.
   * @name lobby
   * @memberof menu
   * @static
   * @function
   * @param {string} code - 입력 키 또는 방을 식별하는 코드
   * @param {boolean[]} readyArray - 양측 준비 여부
   * @param {number} localIndex - 본인의 방 내 순서
   * @param {boolean} connected - 상대 연결 여부
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function lobby(code, readyArray, localIndex, connected) {
    const mine = !!readyArray[localIndex],
      theirs = !!readyArray[1 - localIndex];
    const key = JSON.stringify([code, mine, theirs, connected]);
    if (
      !frame(
        'lobby',
        key,
        bar('친구와 플레이') +
          '<div class="am-content"><h2>대기실</h2><div class="am-ticket"><span>방 코드</span><strong id="am-room-code"></strong>' +
          button('복사', 'copy', 'am-sub') +
          '</div><div class="am-players">' +
          playerLine('1P · 나', mine ? '준비 완료' : '준비 중', roster[0][3]) +
          playerLine(
            '2P · 친구',
            connected ? (theirs ? '준비 완료' : '준비 중') : '입장 대기',
            roster[1][3],
          ) +
          '</div><div class="am-actions">' +
          button('방 나가기', 'leave', 'am-sub') +
          button(mine ? '준비 완료 ✓' : '준비 완료', 'ready', 'am-gold') +
          '</div></div>',
      )
    )
      return;
    panel.querySelector('#am-room-code').textContent = code;
    panel.querySelector('[data-action=ready]').disabled = mine;
  }
  /**
   * 한쪽 선수의 초상화와 선택 상태를 구성한다.
   * @name fighterSide
   * @memberof menu
   * @static
   * @function
   * @param {(number|null)} raw - 아직 확정되지 않을 수 있는 선택 번호
   * @param {boolean} local - 로컬 선수 여부
   * @param {boolean} locked - 내 선택 확정 여부
   * @param {(string|undefined)} opponentLabel - 상대 역할 표시 문구
   * @param {boolean} [pickCPU=false] - CPU 상대를 직접 선택할지 여부
   * @returns {string} 생성한 문자열
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function fighterSide(raw, local, locked, opponentLabel, pickCPU = false) {
    const owner = local ? '1P · 나' : opponentLabel || '2P · 상대';
    const i = raw == null ? -1 : Number(raw);
    const f = roster[i];
    const face = f
      ? '<img class="am-duel-portrait" src="' + picture(i) + '" alt="' + f[0] + '">'
      : '<span class="am-unknown">?</span>';
    return (
      '<div class="am-side" style="--tint:' +
      (local ? '#ff867c' : '#79bcff') +
      '"><small>' +
      owner +
      '</small><div class="am-duel-image">' +
      face +
      '</div><div class="am-fighter-name"><b>' +
      (f ? f[0] : '선택 대기') +
      '</b>' +
      (locked ? '<span>확정 ✓</span>' : '') +
      '</div></div>'
    );
  }
  const skillNotes = [
    [
      '빠른 직선 공격. 카피한 기술이 있으면 대신 사용한다.',
      '발을 높이 든 뒤 내려찍을 때 타격한다.',
      '앞으로 파고들며 강하게 밀어낸다.',
      '체력 20% 이하에서 7초간 AI가 자동으로 전투한다.',
    ],
    [
      '짧은 준비 동작으로 빠르게 견제한다.',
      '몸통을 노리는 근접 공격이다.',
      '가까운 상대를 아래에서 위로 쳐올린다.',
      '0.27초간 회피한다. 성공하면 다음 공격 피해가 45% 증가한다. 재사용 0.72초.',
    ],
    [
      '강화 시 팔꿈치를 크게 내리찍어 조금 더 밀어낸다.',
      '강화 시 더 빠른 하이킥으로 바뀐다.',
      '강화 시 중거리까지 빠르게 뛰어들어 무릎으로 친다.',
      '지상에서 D를 눌렀다 떼면 발동한다. 강화 시 멀리 날려 보낸다.',
    ],
    [
      'Q를 누른 채 상대를 붙잡고 W, E, D로 연계한다.',
      '붙잡은 상대의 다리를 걸어 넘어뜨린다.',
      '잡은 상대를 어깨 너머로 메친다. 가드를 뚫는다.',
      '붙잡은 상대를 강하게 메친다. 가드를 뚫는다.',
    ],
    [
      '빠르게 주먹을 뻗어 연계를 시작한다.',
      '가까이에서 팔꿈치로 친다.',
      '타이밍을 늦춰 때린 뒤 다른 기술로 잇는다.',
      '지상에서 밀착해 맞히면 4초간 일반 기술의 사거리와 피해가 증가한다.',
    ],
    [
      '적중 후 Q로 최대 3회까지 잇는다. 마지막 훅이 더 강하다.',
      '몸을 회전해 멀리 있는 상대를 찬다.',
      '지상에서 가까운 상대를 잡아 넘긴다.',
      '10초간 타격과 피격 횟수에 따라 공격력이 최대 50% 증가한다.',
    ],
    [
      '준비 동작이 길고 한 방이 강하다.',
      '앞으로 크게 전진하며 몸으로 부딪친다.',
      '지상에서 상대를 잡아 들어 올린 뒤 내리꽂는다.',
      '연속 펀치 후 강한 마무리로 상대를 띄운다.',
    ],
    [
      '전방으로 돌진한다. 공중에서는 아래로 급강하한다.',
      '연속으로 세 번 할퀸다. 마지막 타격이 더 강하다.',
      '지상에서 상대를 잡아 뒤집어 넘어뜨린다.',
      '첫 밀치기가 성공하면 상대 위에 올라타 연타한다.',
    ],
  ];
  const profile = document.createElement('dialog');
  profile.id = 'fighter-profile';
  profile.setAttribute('aria-labelledby', 'profile-name');
  profile.innerHTML = `
    <header><img alt=""><div><small></small><h2 id="profile-name"></h2></div>
      <button type="button" data-close>닫기</button></header>
    <div class="profile-stats"></div>
    <p class="profile-passive"></p>
    <dl></dl>
    <footer><button type="button" data-step="-1">← 이전</button>
      <span aria-live="polite"></span><button type="button" data-step="1">다음 →</button></footer>`;
  document.body.append(profile);
  let profileIndex = 0;
  /**
   * 캐릭터 능력치와 패시브 및 네 기술 설명을 채운다.
   * @name showProfile
   * @memberof menu
   * @static
   * @function
   * @param {number} index - 현재 항목의 인덱스
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function showProfile(index) {
    profileIndex = (index + roster.length) % roster.length;
    const id = profileIndex;
    const [name, style, passive, description, ...moves] = fighters[id];
    const stats = window.fighterStats(id);
    profile.style.setProperty('--accent', roster[id][3]);
    profile.querySelector('img').src = picture(id);
    profile.querySelector('small').textContent = style;
    profile.querySelector('h2').textContent = name;
    profile.querySelector('.profile-stats').innerHTML =
      `<span>체력 <b>${stats.health}</b></span><span>이동 속도 <b>${stats.walk}</b></span><span>대시 속도 <b>${stats.dash}</b></span>`;
    profile.querySelector('.profile-passive').innerHTML =
      `<strong>패시브 · ${passive}</strong> ${description}`;
    profile.querySelector('dl').innerHTML = moves
      .map(
        /**
         * 기술별 키와 피해량 및 비용 행을 만든다.
         * @name formatSkill
         * @memberof menu
         * @static
         * @function
         * @param {string} move - 기술명
         * @param {number} slot - Q·W·E·D 순서의 기술 인덱스
         * @returns {string} 생성한 문자열
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (move, slot) => {
          const damage = stats.damage[slot];
          const value = damage ? '기본 피해 ' + damage : '';
          const cost = slot === 3 && id !== 1 ? '게이지 100%' : '';
          return `<div><dt><kbd>${'QWED'[slot]}</kbd>${move}</dt>
        <dd>${skillNotes[id][slot]}</dd><aside>${[value, cost].filter(Boolean).join(' · ')}</aside></div>`;
        },
      )
      .join('');
    profile.querySelector('footer span').textContent = `${id + 1} / ${roster.length}`;
    profile.scrollTop = 0;
  }
  /**
   * 현재 선택한 캐릭터의 상세 정보를 연다.
   * @name openProfile
   * @memberof menu
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function openProfile() {
    const choice =
      panel.querySelector('.am-choice:focus') || panel.querySelector('.am-choice[aria-pressed="true"]');
    showProfile(Number(choice?.dataset.pick ?? 0));
    profile.showModal();
  }
  /**
   * 닫기 버튼으로 프로필을 닫는다.
   * @name closeProfile
   * @memberof menu
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  profile.querySelector('[data-close]').onclick = () => profile.close();
  for (const button of profile.querySelectorAll('[data-step]')) {
    /**
     * 프로필의 이전 또는 다음 캐릭터를 표시한다.
     * @name switchProfile
     * @memberof menu
     * @static
     * @function
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    button.onclick = () => showProfile(profileIndex + Number(button.dataset.step));
  }
  window.addEventListener(
    'keydown',
    /**
     * 프로필의 열기와 닫기 및 좌우 탐색 키를 처리한다.
     * @name handleProfileKey
     * @memberof menu
     * @static
     * @function
     * @param {Event} event - 브라우저에서 전달한 이벤트
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (event) => {
      if (panel.hidden || scene !== 'select' || event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.code === 'KeyF') {
        event.preventDefault();
        if (!event.repeat) {
          if (profile.open) profile.close();
          else if (!document.querySelector('dialog[open]')) openProfile();
        }
      } else if (profile.open && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
        showProfile(profileIndex + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    },
    true,
  );
  /**
   * 선택 가능한 캐릭터 버튼 목록을 만든다.
   * @name selectionRoster
   * @memberof menu
   * @static
   * @function
   * @param {(number|null)} mine - 내 캐릭터 선택 번호
   * @param {(number|null)} theirs - 상대 캐릭터 선택 번호
   * @param {boolean} locked - 내 선택 확정 여부
   * @param {(Object|undefined)} ai - CPU 선택 단계와 무작위 설정
   * @returns {string} 생성한 문자열
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function selectionRoster(mine, theirs, locked, ai) {
    const cpu = ai?.side === 'cpu',
      disabled = ai ? ai.side === 'ready' : locked;
    return (
      '<div class="am-choices am-roster" aria-label="캐릭터 선택">' +
      roster
        .map(
          /**
           * 캐릭터 한 명의 선택 카드 태그를 만든다.
           * @name formatChoice
           * @memberof menu
           * @static
           * @function
           * @param {Array} rosterEntry - 캐릭터 명단 행
           * @param {number} i - 처리 중인 항목의 순서
           * @returns {string} 생성한 문자열
           * @throws {Error} 직접 발생시키는 예외는 없다.
           */
          (rosterEntry, i) =>
            '<button type="button" class="am-choice" data-side="' +
            (cpu ? 'cpu' : 'local') +
            '" data-pick="' +
            i +
            '" aria-label="' +
            rosterEntry[0] +
            '" aria-pressed="' +
            (i === (cpu ? theirs : mine)) +
            '" ' +
            (disabled ? 'disabled' : '') +
            '>' +
            '<img src="' +
            picture(i) +
            '" alt="">' +
            (i === mine ? '<span class="pick-tag pick-one">1P</span>' : '') +
            (i === theirs ? '<span class="pick-tag pick-two">' + (ai ? 'CPU' : '2P') + '</span>' : '') +
            '</button>',
        )
        .join('') +
      '</div>'
    );
  }
  /**
   * 난이도와 상대 무작위 선택 설정을 표시한다.
   * @name aiSetup
   * @memberof menu
   * @static
   * @function
   * @param {string} level - CPU 난이도 코드
   * @param {boolean} random - 무작위로 상대를 선택할지 여부
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function aiSetup(level, random) {
    const levels = [
      ['easy', '쉬움'],
      ['normal', '보통'],
      ['hard', '어려움'],
    ];
    frame(
      'ai-setup',
      level + random,
      bar('VS CPU') +
        '<div class="am-content ai-setup"><h2>AI 대전</h2>' +
        '<label class="ai-row">난이도<select id="ai-difficulty">' +
        levels
          .map(
            /**
             * 난이도 한 항목을 선택 옵션으로 변환한다.
             * @name formatLevel
             * @memberof menu
             * @static
             * @function
             * @param {Array} tuple0 - 난이도 값과 표시 이름
             * @returns {string} 생성한 문자열
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            ([v, title]) =>
              '<option value="' + v + '" ' + (v === level ? 'selected' : '') + '>' + title + '</option>',
          )
          .join('') +
        '</select></label>' +
        '<label class="ai-row">CPU 캐릭터 랜덤<input id="ai-random" role="switch" type="checkbox" ' +
        (random ? 'checked' : '') +
        '></label>' +
        '<div class="am-actions">' +
        button('뒤로', 'leave', 'am-sub') +
        button('시작하기', 'aiStart', 'am-gold') +
        '</div></div>',
    );
  }
  /**
   * 양쪽 캐릭터와 선택 확정 여부를 화면에 반영한다.
   * @name select
   * @memberof menu
   * @static
   * @function
   * @param {(number|null)} mine - 내 캐릭터 선택 번호
   * @param {(number|null)} theirs - 상대 캐릭터 선택 번호
   * @param {boolean} locked - 내 선택 확정 여부
   * @param {boolean} remoteLocked - 상대 선택 확정 여부
   * @param {(string|undefined)} opponentLabel - 상대 역할 표시 문구
   * @param {(Object|undefined)} ai - CPU 선택 단계와 무작위 설정
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function select(mine, theirs, locked, remoteLocked, opponentLabel, ai) {
    const key = JSON.stringify([mine, theirs, locked, remoteLocked, opponentLabel, ai]);
    const manualCPU = ai && ai.side === 'cpu',
      revealed = ai && ai.side === 'ready';
    const enemy = ai?.random && !revealed ? 'CPU · 랜덤' : opponentLabel;
    const label = ai
      ? revealed
        ? '대전 시작'
        : manualCPU
          ? 'CPU 확정'
          : '내 캐릭터 확정'
      : locked
        ? '상대 선택 대기'
        : '캐릭터 확정';
    if (
      !frame(
        'select',
        key,
        bar('FIGHTER SELECT') +
          '<div class="am-content"><h2>파이터 선택</h2><div class="am-versus">' +
          fighterSide(mine, true, locked) +
          '<strong class="am-vs">VS</strong>' +
          fighterSide(theirs, false, remoteLocked, enemy, manualCPU) +
          '</div>' +
          selectionRoster(mine, theirs, locked, ai) +
          '<div class="am-actions">' +
          button(ai ? '뒤로' : '나가기', ai ? 'aiBack' : 'leave', 'am-sub') +
          button('<kbd>F</kbd> 능력치 · 스킬', 'profile', 'am-profile') +
          button(label, 'lock', 'am-gold') +
          '</div></div>',
      )
    )
      return;
    const confirm = panel.querySelector('[data-action=lock]');
    confirm.disabled = !ai && (locked || mine == null);
    const active =
      panel.querySelector('.am-choice[aria-pressed="true"]:enabled') ||
      panel.querySelector('.am-choice:enabled') ||
      (!confirm.disabled && confirm);
    active?.focus?.({
      preventScroll: true,
    });
  }
  window.addEventListener(
    'keydown',
    /**
     * 캐릭터 선택창에서 키보드 탐색과 확정을 처리한다.
     * @name handleRosterKey
     * @memberof menu
     * @static
     * @function
     * @param {Event} e - 수신 이벤트
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (e) => {
      if (
        panel.hidden ||
        scene !== 'select' ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        document.querySelector('dialog[open]')
      )
        return;
      const menuKey = e.key === 'Enter' || e.key.startsWith('Arrow');
      if (!menuKey) return;
      const target = e.target.closest?.('button');
      const choices = Array.from(panel.querySelectorAll('.am-choice:enabled'));
      const choice = choices.includes(target)
        ? target
        : choices.find(
            /**
             * 현재 선택 표시가 붙은 버튼을 찾는다.
             * @name isCurrentChoice
             * @memberof menu
             * @static
             * @function
             * @param {HTMLButtonElement} candidateButton - 선택 후보 버튼
             * @returns {boolean} 조건의 충족 여부
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            (candidateButton) => candidateButton.getAttribute('aria-pressed') === 'true',
          ) || choices[0];
      if (e.key === 'Enter') {
        if (target && panel.contains(target) && !target.matches('.am-choice,[data-action="lock"]')) return;
        e.preventDefault();
        if (e.repeat) return;
        if (choice && choice.getAttribute('aria-pressed') !== 'true') {
          action(choice.dataset.side === 'cpu' ? 'cpuPick' : 'pick', Number(choice.dataset.pick));
        }
        if (!panel.querySelector('[data-action=lock]').disabled) action('lock');
        return;
      }
      if (!choice) return;
      e.preventDefault();
      const columns = getComputedStyle(choice.parentElement).gridTemplateColumns.trim().split(/\s+/).length;
      const index = choices.indexOf(choice),
        count = choices.length;
      const next =
        e.key === 'ArrowLeft'
          ? (index + count - 1) % count
          : e.key === 'ArrowRight'
            ? (index + 1) % count
            : e.key === 'ArrowUp'
              ? Math.max(0, index - columns)
              : Math.min(count - 1, index + columns);
      choices[next].focus({
        preventScroll: true,
      });
      action(choice.dataset.side === 'cpu' ? 'cpuPick' : 'pick', Number(choices[next].dataset.pick));
    },
    true,
  );
  /**
   * 메뉴 오류 문구를 표시하고 방 입력을 다시 허용한다.
   * @name error
   * @memberof menu
   * @static
   * @function
   * @param {string} text - 오류 표시 문구
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function error(text) {
    if (panel.hidden) home();
    const note = panel.querySelector('.am-error');
    if (note) note.textContent = String(text);
    panel.querySelectorAll('[data-action=create],button[type=submit]').forEach(
      /**
       * 방 생성과 제출 버튼을 다시 활성화한다.
       * @name enableForm
       * @memberof menu
       * @static
       * @function
       * @param {HTMLElement} el - 다시 활성화할 컨트롤
       * @returns {boolean} 조건의 충족 여부
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (el) => (el.disabled = false),
    );
  }
  panel.addEventListener(
    'click',
    /**
     * 버튼의 데이터 속성을 읽어 메뉴 명령을 실행한다.
     * @name handleMenuClick
     * @memberof menu
     * @static
     * @function
     * @param {Event} event - 브라우저에서 전달한 이벤트
     * @returns {Promise.<void>} 비동기 처리 완료
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    async (event) => {
      const b = event.target.closest('button');
      if (!b || b.disabled || b.type === 'submit' || b.classList.contains('fullscreen-toggle')) return;
      if (b.hasAttribute('data-pick')) {
        action(b.dataset.side === 'cpu' ? 'cpuPick' : 'pick', Number(b.dataset.pick));
        return;
      }
      const eventName = b.dataset.action;
      if (eventName === 'profile') {
        openProfile();
        return;
      }
      if (eventName === 'guide') {
        document.getElementById('guide').showModal();
        return;
      }
      if (eventName === 'friends') {
        friends();
        return;
      }
      if (eventName === 'copy') {
        const code = panel.querySelector('#am-room-code').textContent;
        try {
          await navigator.clipboard.writeText(code);
          b.textContent = '복사됨';
        } catch {
          error('방 코드를 선택해서 복사해 줘.');
        }
        return;
      }
      if (eventName === 'create') b.disabled = true;
      action(eventName);
    },
  );
  panel.addEventListener(
    'change',
    /**
     * 난이도 변경을 대전 설정에 반영한다.
     * @name changeDifficulty
     * @memberof menu
     * @static
     * @function
     * @param {Event} e - 수신 이벤트
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (e) => {
      if (e.target.id === 'ai-difficulty') action('difficulty', e.target.value);
      if (e.target.id === 'ai-random') action('random', e.target.checked);
    },
  );
  panel.addEventListener(
    'submit',
    /**
     * 방 코드 제출 시 기본 이동을 막고 입장을 요청한다.
     * @name submitRoom
     * @memberof menu
     * @static
     * @function
     * @param {Event} event - 브라우저에서 전달한 이벤트
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (event) => {
      event.preventDefault();
      const code = event.target.elements.code.value.trim().toUpperCase();
      if (!code) {
        error('방 코드를 입력해 줘.');
        return;
      }
      event.target.querySelector('button').disabled = true;
      action('join', code);
    },
  );
  /**
   * 프로필과 메뉴를 닫고 게임 입력을 허용한다.
   * @name hide
   * @memberof menu
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function hide() {
    profile.close();
    panel.hidden = true;
    document.body.classList.remove('am-open');
  }
  window.ArcadeMenu = {
    home,
    lobby,
    select,
    aiSetup,
    searching,
    error,
    hide,
  };
  home();
})();
