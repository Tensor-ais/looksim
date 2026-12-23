/**
 * 전투 판정과 입력 및 카메라.
 * @namespace engine
 */
/**
 * 전투 상태와 입력 리스너를 초기화한다.
 * @name initializeCombat
 * @memberof engine
 * @static
 * @function
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
(() => {
  const keys = new Set();
  const guardKeys = ['ShiftRight', 'ShiftLeft', 'KeyF', 'Shift'];
  /**
   * 현재 키 집합에 가드 입력이 있는지 확인한다.
   * @name guardHeld
   * @memberof engine
   * @static
   * @function
   * @param {Set.<string>} [held=keys] - 현재 눌린 키 코드 집합
   * @returns {boolean} 조건의 충족 여부
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  const guardHeld = (held = keys) =>
    guardKeys.some(
      /**
       * 각 가드 키가 눌렸는지 검사한다.
       * @name isPressedGuardKey
       * @memberof engine
       * @static
       * @function
       * @param {string} code - 입력 키 또는 방을 식별하는 코드
       * @returns {boolean} 조건의 충족 여부
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (code) => held.has(code),
    );
  /**
   * 좌우 Shift와 키 이벤트를 내부 입력 코드로 정규화한다.
   * @name inputCode
   * @memberof engine
   * @static
   * @function
   * @param {Event} event - 브라우저에서 전달한 이벤트
   * @returns {string} 생성한 문자열
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  const inputCode = (event) =>
    event.key === 'Shift' && !event.code?.startsWith('Shift') ? 'Shift' : event.code;
  const guardLamp = document.getElementById('guardLamp');
  /**
   * 관전 방향에 맞춰 가드 표시를 갱신한다.
   * @name guardStatus
   * @memberof engine
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function guardStatus() {
    guardLamp.hidden = scene !== 'fight' || !fighters[netRole === 'guest' ? 1 : 0]?.guard;
  }
  const controls = ['KeyQ', 'KeyW', 'KeyE', 'KeyD'];
  const names = [
    ['스트레이트', '내려차기', '정권지르기', '무의식'],
    ['잽', '보디 훅', '어퍼컷', '속도의 경지'],
    ['팔꿈치 찍기', '로킥', '플라잉 니킥', '압축 로우킥'],
    ['붙잡기', '다리 걸기', '업어치기', '진무진 씨름'],
    ['시스테마', '시스테마', '시스테마', '칼리 아르니스'],
    ['훅', '회전 발차기', '메치기', '극복의 경지'],
    ['강펀치', '몸 부딪치기', '제압', '복싱'],
    ['맹수의 습격', '광란의 할퀴기', '아이키도', '마운트'],
  ];
  // Reach, damage, startup, recovery, forward travel and strike height.
  const styles = [
    [
      [48, 6, 0.09, 0.17, 7, 55],
      [65, 12, 0.2, 0.26, 9, 58],
      [58, 23, 0.134, 0.38, 16, 49],
      [0, 0, 0, 0, 0, 0],
    ],
    [
      [53, 5, 0.06, 0.13, 4, 62],
      [46, 10, 0.13, 0.22, 10, 34],
      [45, 15, 0.22, 0.3, 10, 46],
      [0, 0, 0, 0, 0, 0],
    ],
    [
      [48, 9, 0.12, 0.21, 7, 56],
      [77, 11, 0.18, 0.28, 10, 22],
      [67, 16, 0.22, 0.33, 30, 51],
      [76, 30, 0.12, 0.4, 13, 22],
    ],
    [
      [58, 0, 0.14, 0.25, 8, 42],
      [43, 15, 0.18, 0.25, 0, 21],
      [44, 23, 0.46, 0.28, 0, 40],
      [45, 42, 0.7, 0.42, 0, 43],
    ],
    [
      [52, 6, 0.1, 0.21, 8, 50],
      [46, 8, 0.12, 0.22, 8, 45],
      [54, 9, 0.14, 0.24, 10, 52],
      [50, 0, 0.22, 0.3, 5, 58],
    ],
    [
      [50, 7, 0.107, 0.21, 10, 52],
      [71, 15, 0.215, 0.285, 13, 56],
      [38, 21, 0.14, 0.32, 9, 52],
      [0, 0, 0, 0, 0, 0],
    ],
    [
      [59, 21, 0.31, 0.46, 11, 57],
      [47, 17, 0.35, 0.47, 72, 46],
      [44, 27, 0.25, 0.42, 6, 45],
      [53, 4, 0.24, 0.43, 8, 53],
    ],
    [
      [31, 10, 0.06, 0.46, 0, 42],
      [49, 5, 0.13, 0.54, 7, 48],
      [39, 20, 0.17, 0.27, 5, 42],
      [46, 4, 0.23, 0.3, 7, 44],
    ],
  ];
  let scene = 'off',
    fighters = [],
    wins = [0, 0],
    round = 1,
    clock = 60,
    intro = 0,
    end = 0,
    won = 0;
  let raf = 0,
    last = 0,
    age = 0,
    freeze = 0,
    shake = 0,
    effects = [],
    message = '',
    messageTime = 0,
    buffer = null,
    audio = null;
  let difficulty = 'hard';
  const maxHP = 160;
  let practice = false,
    dummyMode = 'idle',
    practiceHP = maxHP,
    dummySlot = 0;
  let netRole = '',
    frameSeq = 0,
    inputSeq = 0,
    lastSent = -Infinity,
    hudNote = '';
  let lastHit = 0,
    lastPlayed = 0,
    remoteBuffer = null,
    previousPose = null,
    poseTime = 0,
    poseInterval = 40;
  const remoteKeys = new Set();
  // Predict only the guest's visual wind-up. Never run strike(), consume real
  // resources or change the opponent before the host confirms the action.
  let windup = null,
    sentImpact = 0;
  // The guest can display a requested slip immediately. Only the host runs
  // the dodge window, cooldown, counter bonus and hit detection.
  let slipCue = null,
    boxingDelay = 0;
  const slipDuration = 0.27;
  /**
   * 이진성의 위빙 진행률을 계산하여 늦게 도착한 확인 프레임에서 동작이 반복되지 않도록 한다.
   * @name boxerPose
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {number} now - 프레임 기준 시각(밀리초)
   * @returns {(number|null)} 진행률 0~1 또는 위빙 미표시 시 null
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function boxerPose(combatant, now) {
    const local = combatant === fighters[1];
    if (local && slipCue) {
      const elapsed = Math.max(0, (now - slipCue.start) / 1000);
      const accepted = combatant.weaveSeq === slipCue.seq;
      const rejected = confirmedInput >= slipCue.seq && !accepted;
      if (
        rejected ||
        combatant.hp <= 0 ||
        combatant.stun > 0 ||
        combatant.grabbed ||
        combatant.fall ||
        combatant.thrown > 0 ||
        now - poseTime > 450 ||
        elapsed > 1.4
      ) {
        slipCue = null;
      } else if (elapsed < slipDuration && (!accepted || combatant.weave > 0)) {
        return Math.max(1 / 12, elapsed / slipDuration);
      } else if (accepted && combatant.weave > 0) {
        // The matching late packet must not play D a second time.
        return 1;
      } else if (accepted) slipCue = null;
    }
    if (combatant.weave > 0) {
      const track = previousPose?.[local ? 1 : 0];
      return limit(((track?.slipAge ?? 0) + Math.max(0, now - poseTime) / 1000) / slipDuration, 0, 1);
    }
    return null;
  }
  /**
   * 방장의 판정 전 참가자 화면에서 공격 준비 자세와 위빙을 표시할 조건을 검사한다.
   * @name previewAttack
   * @memberof engine
   * @static
   * @function
   * @param {string} code - 입력 키 또는 방을 식별하는 코드
   * @param {boolean} [released=false] - 차지 키를 놓았는지 여부
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function previewAttack(code, released = false) {
    const slot = controls.indexOf(code),
      self = fighters[1],
      now = performance.now();
    if (slot < 0 || !canPredict || !previousPose || now - poseTime > 450 || self.awake > 0 || busy(self))
      return;
    if (released && (slot !== 3 || self.id !== 2 || !(windup?.charge || self.charge))) return;
    if (!released && (windup || self.charge || (self.move && !self.move.confirmed))) return;
    if (self.id === 3 && slot > 0 && !keys.has('KeyQ')) return;
    if (self.id === 1 && slot === 3) {
      if (!released && self.weaveWait <= 0 && !slipCue && (!self.move || self.move.slot < 2)) {
        slipCue = {
          seq: inputSeq,
          start: now,
        };
      }
      return;
    }
    // Power-ups and dodges are authoritative state changes, not attacks.
    if (slot === 3 && [0, 1, 5].includes(self.id)) return;
    const throwing = slot === 0 && self.id !== 3 && guardHeld(keys);
    const actor = {
      ...self,
      move: self.move
        ? {
            ...self.move,
          }
        : null,
      history: [],
      repeatWait: self.repeatWait || [0, 0, 0, 0],
      charge: released || self.charge,
    };
    if (!attack(actor, slot, throwing, released, true)) return;
    windup = {
      seq: inputSeq,
      start: now,
      move: actor.move,
      charge: actor.charge,
      origin: predictedWalk?.x ?? self.x,
      elapsed: 0,
    };
    predictedWalk = null;
  }
  /**
   * 확인 순번을 대조하고 참가자의 공격 준비 자세를 그렸는지 반환한다.
   * @name drawWindup
   * @memberof engine
   * @static
   * @function
   * @param {number} now - 프레임 기준 시각(밀리초)
   * @param {number} deltaSeconds - 직전 갱신 이후 경과한 초
   * @returns {boolean} 조건의 충족 여부
   * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
   */
  function drawWindup(now, deltaSeconds) {
    const self = fighters[1],
      preview = windup;
    if (!preview) return false;
    if (!canPredict || now - poseTime > 450 || now - preview.start > 1400 || busy(self) || self.hp <= 0) {
      windup = null;
      return false;
    }
    const move = preview.move;
    if (confirmedInput >= preview.seq) {
      if (
        !move ||
        self.move?.sourceSeq !== preview.seq ||
        self.move.style !== move.style ||
        self.move.slot !== move.slot ||
        self.move.elapsed >= preview.elapsed
      ) {
        windup = null;
        return false;
      }
      // Avoid rewinding the first few animation frames when the echo arrives.
      fighters[1] = {
        ...self,
        move: {
          ...self.move,
          elapsed: preview.elapsed,
        },
      };
    } else {
      if (move) {
        const lead = Math.min(move.wind * 0.88, move.total * 0.32);
        const seconds = Math.max(0, now - preview.start) / 1000;
        if (self.id === 1 && !move.throwing) {
          // A jab winds up in just 45 ms. Pace the anticipation over the
          // measured acknowledgement delay, without showing an unconfirmed hit.
          const duration = limit(
            (boxingDelay || poseInterval * (poseInterval > 70 ? 5.5 : 2.5)) / 1000,
            0.045,
            0.85,
          );
          preview.elapsed = lead * (0.18 + 0.82 * limit(seconds / duration, 0, 1));
        } else
          preview.elapsed = lead * (1 - Math.exp(((-attackRate * seconds) / Math.max(0.01, lead)) * 1.6));
        move.elapsed = Math.max(preview.elapsed, Math.min(lead, move.total / 24));
        preview.elapsed = move.elapsed;
      }
      fighters[1] = {
        ...self,
        x: preview.origin,
        walk: false,
        guard: false,
        low: false,
        charge: preview.charge,
        grip: false,
        move,
      };
    }
    try {
      render(deltaSeconds);
    } finally {
      fighters[1] = self;
    }
    return true;
  }
  let predictedWalk = null,
    canPredict = false,
    confirmedInput = 0;
  /**
   * 참가자 시점의 좌우 입력을 경기장 기준 방향으로 변환한다.
   * @name guestDirection
   * @memberof engine
   * @static
   * @function
   * @returns {number} 계산한 수치
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function guestDirection() {
    return Number(keys.has('ArrowLeft')) - Number(keys.has('ArrowRight'));
  }
  /**
   * 입력 확인 전에는 이동을 제한적으로 보간하고 피격이나 행동 제한 중에는 방장 상태를 표시한다.
   * @name drawGuestFrame
   * @memberof engine
   * @static
   * @function
   * @param {number} now - 프레임 기준 시각(밀리초)
   * @param {number} deltaSeconds - 직전 갱신 이후 경과한 초
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
   */
  function drawGuestFrame(now, deltaSeconds) {
    if (drawWindup(now, deltaSeconds)) return;
    const self = fighters[1],
      opponent = fighters[0];
    if (
      !canPredict ||
      !previousPose ||
      now - poseTime > 450 ||
      self.move ||
      self.dash > 0 ||
      self.guard ||
      self.low ||
      self.stun > 0 ||
      self.thrown > 0 ||
      self.blockStun > 0 ||
      self.awake > 0 ||
      self.grabbed ||
      self.fall ||
      self.charge ||
      self.grip ||
      self.weave > 0 ||
      self.y > 0 ||
      guardHeld() ||
      keys.has('ArrowDown')
    ) {
      predictedWalk = null;
      render(deltaSeconds);
      return;
    }
    const direction = guestDirection();
    if (!predictedWalk && direction)
      predictedWalk = {
        x: self.x,
        seq: inputSeq,
        changed: now,
        direction,
      };
    const walk = predictedWalk;
    if (!walk) {
      render(deltaSeconds);
      return;
    }
    if (walk.direction !== direction) {
      walk.direction = direction;
      walk.seq = inputSeq;
      walk.changed = now;
    }
    const pending = confirmedInput < walk.seq && now - walk.changed < 1400;
    const target = previousPose[1].toX;
    const speed = walkSpeed(self.id) * movementRate(self);
    if (direction) {
      const stride = direction * speed * deltaSeconds;
      const gap = (opponent.x - walk.x) * direction;
      const step =
        gap > 0 && opponent.y < 55 ? Math.min(Math.abs(stride), Math.max(0, gap - 29)) : Math.abs(stride);
      walk.x = limit(walk.x + direction * step, 23, 617);
      // Bound prediction when the peer stalls or a collision blocks movement.
      const lead = limit((walk.x - target) * direction, 0, speed * 1.1);
      if (!pending) walk.x += (target + direction * lead - walk.x) * (1 - Math.exp(-14 * deltaSeconds));
    } else if (!pending) {
      walk.x += limit(
        (target - walk.x) * (1 - Math.exp(-20 * deltaSeconds)),
        -180 * deltaSeconds,
        180 * deltaSeconds,
      );
      if (Math.abs(walk.x - target) < 0.15 && Math.abs(self.x - target) < 0.15) {
        predictedWalk = null;
        render(deltaSeconds);
        return;
      }
    }
    const x = self.x,
      walking = self.walk;
    self.x = walk.x;
    self.walk = !!direction;
    try {
      render(deltaSeconds);
    } finally {
      self.x = x;
      self.walk = walking;
    }
  }
  const playableKeys = new Set([
    ...controls,
    ...guardKeys,
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'Space',
  ]);
  /**
   * 송수신 순번과 이전 자세를 초기화한다.
   * @name resetNetwork
   * @memberof engine
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function resetNetwork() {
    poseInterval = 40;
    poseTime = 0;
    netRole = '';
    frameSeq = 0;
    inputSeq = 0;
    lastSent = -Infinity;
    lastHit = lastPlayed = 0;
    slipCue = null;
    boxingDelay = 0;
    sentImpact = 0;
    windup = null;
    predictedWalk = null;
    canPredict = false;
    confirmedInput = 0;
    camera.round = 0;
    remoteKeys.clear();
    remoteBuffer = null;
    previousPose = null;
  }
  const stanceDelay = 3,
    stanceLift = 0.32;
  /**
   * 기준 체력의 백분율을 정수 체력으로 환산한다.
   * @name hpAt
   * @memberof engine
   * @static
   * @function
   * @param {number} percent - 기준 체력에 대한 백분율
   * @returns {number} 계산한 수치
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  const hpAt = (percent) => Math.round((maxHP * percent) / 100);
  /**
   * 바스코가 생존하고 체력이 35% 이하인지 검사한다.
   * @name runnersHigh
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @returns {boolean} 조건의 충족 여부
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  const runnersHigh = (combatant) =>
    combatant.id === 2 && combatant.hp > 0 && combatant.hp * 100 <= combatant.maxHP * 35;
  /**
   * 러너스 하이에 따른 걷기와 대시 배율을 구한다.
   * @name movementRate
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @returns {number} 계산한 수치
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  const movementRate = (combatant) => (runnersHigh(combatant) ? 1.2 : 1);
  const attackRate = 1.34;
  const rushHitRecovery = 0.27;
  const signatures = [
    '#8ef2ca',
    '#9ad5ff',
    '#ffa05b',
    '#d2a0fa',
    '#ffdf97',
    '#c593ff',
    '#ffe9dd',
    '#e7586b',
  ];
  let accents = [];
  /**
   * 수치를 지정한 구간으로 제한한다.
   * @name limit
   * @memberof engine
   * @static
   * @function
   * @param {number} valueToClamp - 보간하거나 제한할 수치
   * @param {number} minimum - 허용되는 최솟값
   * @param {number} maximum - 허용되는 최댓값
   * @returns {number} 계산한 수치
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  const ground = 249,
    limit = (valueToClamp, minimum, maximum) => Math.max(minimum, Math.min(maximum, valueToClamp));
  /**
   * 파이터별 최대 체력을 구한다.
   * @name healthFor
   * @memberof engine
   * @static
   * @function
   * @param {number} id - 파이터 명단의 0 기반 번호
   * @returns {number} 계산한 수치
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  const healthFor = (id) => (id === 7 ? hpAt(56) : id === 6 ? 192 : maxHP);
  /**
   * 기본 보행 속도를 구한다.
   * @name walkSpeed
   * @memberof engine
   * @static
   * @function
   * @param {number} id - 파이터 명단의 0 기반 번호
   * @returns {number} 계산한 수치
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  const walkSpeed = (id) => (id === 1 ? 129 : id === 2 ? 102 : id === 6 ? 89 : 118);
  /**
   * 기본 대시 속도를 구한다.
   * @name dashSpeed
   * @memberof engine
   * @static
   * @function
   * @param {number} id - 파이터 명단의 0 기반 번호
   * @returns {number} 계산한 수치
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  const dashSpeed = (id) => (id === 6 ? 315 : 380);
  /**
   * 선택창에 표시할 체력과 속도 및 피해량을 모은다.
   * @name fighterStats
   * @memberof engine
   * @static
   * @function
   * @param {number} id - 파이터 명단의 0 기반 번호
   * @returns {Object} 결과 데이터
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.fighterStats = (id) => ({
    health: healthFor(id),
    walk: walkSpeed(id),
    dash: dashSpeed(id),
    damage: styles[id].map(
      /**
       * 기술 수치표에서 기본 피해량을 뽑는다.
       * @name readBaseDamage
       * @memberof engine
       * @static
       * @function
       * @param {number[]} move - 기술별 수치표의 한 행
       * @returns {number} 계산한 수치
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (move) => move[1],
    ),
  });
  /**
   * 시작 위치와 방향에 맞춰 파이터의 전투 상태를 만든다.
   * @name fighter
   * @memberof engine
   * @static
   * @function
   * @param {number} id - 파이터 명단의 0 기반 번호
   * @param {number} x - 가로 위치 또는 변위(픽셀)
   * @param {number} dir - 바라보는 방향 부호
   * @returns {Object} 결과 데이터
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function fighter(id, x, dir) {
    const health = healthFor(id);
    return {
      painDefense: id === 7 ? 100 : undefined,
      sinceAttack: stanceDelay + stanceLift,
      contacts: 0,
      revivals: 0,
      revive: 0,
      power: 0,
      bonus: 0,
      headPivot: false,
      id,
      x,
      dir,
      y: 0,
      vy: 0,
      maxHP: health,
      hp: health,
      stun: 0,
      blockStun: 0,
      thrown: 0,
      guardGrace: 0,
      guard: false,
      low: false,
      repeatWait: [0, 0, 0, 0],
      kali: 0,
      gripTime: 0,
      regrabWait: 0,
      dash: 0,
      dashWait: 0,
      chain: 0,
      sum: 0,
      walk: false,
      move: null,
      brain: 0.3,
      intent: 0,
      blockTime: 0,
      meter: 0,
      awake: 0,
      weave: 0,
      weaveWait: 0,
      boost: false,
      charge: false,
      grip: false,
      grabbed: false,
      gripGuard: false,
      dashDir: 0,
      lastTap: null,
      history: [],
      copy: null,
      fall: null,
      tilt: 0,
      anim: Math.random(),
    };
  }
  /**
   * 로컬 플레이어를 왼쪽에 배치해 게이지와 점수를 갱신한다.
   * @name hud
   * @memberof engine
   * @static
   * @function
   * @param {string} [note=''] - 화면에 표시할 경기 안내
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function hud(note = '') {
    hudNote = note;
    const local = netRole === 'guest' ? 1 : 0;
    window.updateMeters?.(fighters[local], fighters[1 - local]);
    window.updateHUD?.(
      fighters[local].hp,
      fighters[1 - local].hp,
      Math.ceil(clock),
      wins[local],
      wins[1 - local],
      round,
      note,
    );
  }
  /**
   * 공격의 종류와 강도에 맞춰 효과음을 합성한다.
   * @name sound
   * @memberof engine
   * @static
   * @function
   * @param {string} type - 처리할 동작이나 메시지의 종류
   * @param {boolean} [heavy=false] - 강한 타격 효과 적용 여부
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function sound(type, heavy = false) {
    if (!audio || window.fightMuted || audio.state !== 'running') return;
    const oscillator = audio.createOscillator(),
      gain = audio.createGain(),
      now = audio.currentTime;
    oscillator.type = type === 'guard' ? 'triangle' : 'sawtooth';
    oscillator.frequency.setValueAtTime(type === 'guard' ? 690 : heavy ? 166 : 240, now);
    oscillator.frequency.exponentialRampToValueAtTime(type === 'guard' ? 160 : 38, now + 0.09);
    gain.gain.setValueAtTime(type === 'swing' ? 0.014 : 0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(now + 0.13);
  }
  /**
   * 선수와 라운드 타이머를 초기화한다.
   * @name resetRound
   * @memberof engine
   * @static
   * @function
   * @param {number[]} ids - 두 파이터의 번호
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function resetRound(ids) {
    const prior = fighters;
    fighters = [fighter(ids[0], 222, 1), fighter(ids[1], 418, -1)];
    if (round > 1)
      fighters.forEach(
        /**
         * 라운드 시작 시 파이터별 상태를 설정한다.
         * @name carryRoundStats
         * @memberof engine
         * @static
         * @function
         * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
         * @param {number} i - 처리 중인 항목의 순서
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (combatant, i) => {
          combatant.contacts = prior[i].contacts;
          combatant.revivals = prior[i].revivals;
        },
      );
    clock = 60;
    intro = netRole ? 1.3 : 2.1;
    end = 0;
    remoteBuffer = null;
    freeze = shake = 0;
    buffer = null;
    effects = [];
    accents = [];
    messageTime = 0;
    hud('ROUND ' + round);
  }
  /**
   * 기존 프레임 예약을 취소하고 메인 루프를 다시 시작한다.
   * @name restartLoop
   * @memberof engine
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function restartLoop() {
    cancelAnimationFrame(raf);
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  /**
   * 상대와 난이도를 선택해 대전을 시작한다.
   * @name startFight
   * @memberof engine
   * @static
   * @function
   * @param {number} id - 파이터 명단의 0 기반 번호
   * @param {number} opponentId - 상대 파이터 번호
   * @param {string} [level="hard"] - CPU 난이도 코드
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.startFight = (id, opponentId, level = 'hard') => {
    difficulty = level;
    resetNetwork();
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      audio.resume().catch(
        /**
         * 브라우저가 오디오 재개를 거부해도 전투를 계속한다.
         * @name ignoreAudioDenial
         * @memberof engine
         * @static
         * @function
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        () => {},
      );
    } catch {}
    practice = false;
    keys.clear();
    wins = [0, 0];
    round = 1;
    scene = 'fight';
    resetRound([id, opponentId]);
    restartLoop();
  };
  /**
   * 방장과 참가자의 시점을 정하고 온라인 대전을 시작한다.
   * @name startNetFight
   * @memberof engine
   * @static
   * @function
   * @param {number} local - 내 파이터 번호
   * @param {number} opponent - 상대 파이터 번호
   * @param {boolean} isHost - 방장 역할 여부
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.startNetFight = (local, opponent, isHost) => {
    window.startFight(isHost ? local : opponent, isHost ? opponent : local);
    netRole = isHost ? 'host' : 'guest';
    intro = 1.3;
    hud('ROUND 1');
  };
  /**
   * 훈련 체력과 더미의 행동을 지정하고 선수를 가까이 놓는다.
   * @name startPractice
   * @memberof engine
   * @static
   * @function
   * @param {number} id - 파이터 명단의 0 기반 번호
   * @param {number} opponentId - 상대 파이터 번호
   * @param {string} mode - 훈련 더미 동작 코드
   * @param {(number|boolean)} low - 시작 체력 백분율 또는 저체력 설정
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.startPractice = (id, opponentId, mode, low) => {
    window.startFight(id, opponentId);
    practice = true;
    dummyMode = mode;
    practiceHP = Math.round((fighters[0].maxHP * (typeof low === 'number' ? low : low ? 20 : 100)) / 100);
    dummySlot = 0;
    intro = 0;
    fighters[0].x = 290;
    fighters[1].x = 331;
    fighters[0].hp = practiceHP;
    hud();
  };
  /**
   * 훈련 상대의 반응 방식을 바꾼다.
   * @name setDummyMode
   * @memberof engine
   * @static
   * @function
   * @param {string} mode - 훈련 더미 동작 코드
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.setDummyMode = (mode) => {
    dummyMode = mode;
  };
  /**
   * 훈련 상대의 접근과 가드 및 반복 공격을 계산한다.
   * @name stepDummy
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {Object} other - 상대 파이터의 현재 상태
   * @param {number} deltaSeconds - 직전 갱신 이후 경과한 초
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function stepDummy(combatant, other, deltaSeconds) {
    const repeat = dummyMode === 'attack';
    const outside = Math.abs(other.x - combatant.x) > 39;
    combatant.brain -= deltaSeconds;
    if (combatant.grip) attack(combatant, combatant.meter >= 100 ? 3 : 2);
    if (combatant.charge) attack(combatant, 3, false, true);
    if (
      repeat &&
      !outside &&
      combatant.brain <= 0 &&
      attack(
        combatant,
        combatant.id === 3
          ? 0
          : dummySlot === 3 && combatant.id !== 1 && combatant.meter < 100
            ? 0
            : dummySlot,
      )
    ) {
      dummySlot = (dummySlot + 1) % 4;
      combatant.brain = 1.55;
    }
    stepFighter(
      combatant,
      other,
      deltaSeconds,
      repeat && outside ? Math.sign(other.x - combatant.x) : 0,
      dummyMode === 'guard',
      false,
    );
  }
  /**
   * 전투와 입력 처리 및 네트워크 상태를 정리한다.
   * @name stopFight
   * @memberof engine
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.stopFight = () => {
    scene = 'off';
    resetNetwork();
    guardStatus();
    keys.clear();
    cancelAnimationFrame(raf);
  };
  /**
   * 선택한 두 파이터의 미리보기를 준비한다.
   * @name demoFight
   * @memberof engine
   * @static
   * @function
   * @param {number} [id=0] - 파이터 명단의 0 기반 번호
   * @param {number} [opponentId=1] - 상대 파이터 번호
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.demoFight = (id = 0, opponentId = 1) => {
    resetNetwork();
    practice = false;
    scene = 'demo';
    keys.clear();
    fighters = [fighter(id, 218, 1), fighter(opponentId, 422, -1)];
    effects = [];
    accents = [];
    shake = 0;
    restartLoop();
  };
  /**
   * 최근 행동을 제한된 길이의 예측 기록에 보관한다.
   * @name remember
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {string} type - 처리할 동작이나 메시지의 종류
   * @param {number} [slot=-1] - Q·W·E·D 순서의 기술 인덱스
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function remember(combatant, type, slot = -1) {
    combatant.history.push({
      type,
      slot,
      time: age,
    });
    if (combatant.history.length > 48) combatant.history.shift();
  }
  /**
   * 게이지를 허용 범위 안에서 충전한다.
   * @name gain
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {number} value - 적용할 수치
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function gain(combatant, value) {
    if (combatant.id !== 1) combatant.meter = limit(combatant.meter + value * 1.2, 0, 100);
  }
  /**
   * 행동을 제한하는 경직 또는 낙하 상태가 있는지 판별한다.
   * @name busy
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @returns {(boolean|Object|null)} 동작 제한 여부 또는 낙하 상태
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function busy(combatant) {
    return (
      combatant.revive > 0 ||
      combatant.fall ||
      combatant.grabbed ||
      combatant.stun > 0 ||
      combatant.thrown > 0 ||
      combatant.blockStun > 0 ||
      combatant.dash > 0 ||
      combatant.weave > 0
    );
  }
  /**
   * 이동 가능한 파이터에게 대시 방향과 재사용 시간을 설정한다.
   * @name evade
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {number} [direction=-f.dir] - 대시의 좌우 방향 부호
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function evade(combatant, direction = -combatant.dir) {
    if (
      busy(combatant) ||
      combatant.move ||
      combatant.charge ||
      combatant.grip ||
      combatant.y ||
      combatant.dashWait > 0
    )
      return;
    combatant.dash = 0.16;
    combatant.dashDir = direction;
    combatant.dashWait = 1;
    combatant.guard = false;
    remember(combatant, 'evade');
  }
  /**
   * 같은 경기에서 반대편 파이터를 찾는다.
   * @name opponentOf
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @returns {Object} 결과 데이터
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function opponentOf(combatant) {
    return fighters[combatant === fighters[0] ? 1 : 0];
  }
  /**
   * 잡기를 풀고 두 파이터의 구속 상태를 정리한다.
   * @name releaseGrip
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function releaseGrip(combatant) {
    if (combatant.grip) {
      combatant.grip = false;
      const target = opponentOf(combatant);
      target.grabbed = false;
      target.regrabWait = 0.48;
    }
  }
  /**
   * 맨손 시스테마 연계 기술인지 검사한다.
   * @name systema
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {Object} activeMove - 현재 기술의 시간과 판정 정보
   * @returns {boolean} 조건의 충족 여부
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function systema(combatant, activeMove) {
    return (
      combatant.id === 4 &&
      activeMove?.style === 4 &&
      activeMove.slot < 3 &&
      !activeMove.armed &&
      !activeMove.throwing
    );
  }
  /**
   * 게이지와 연계 조건을 검사한 뒤 기술이나 차지를 시작한다.
   * @name attack
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {number} slot - Q·W·E·D 순서의 기술 인덱스
   * @param {boolean} [throwing=false] - 잡기 공격 여부
   * @param {boolean} [release=false] - 차지를 해제해 발동할지 여부
   * @param {boolean} [preview=false] - 실제 판정 없이 준비 자세만 계산할지 여부
   * @returns {boolean} 조건의 충족 여부
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function attack(combatant, slot, throwing = false, release = false, preview = false) {
    if (preview && slot === 3 && [0, 1, 5].includes(combatant.id)) return false;
    if (combatant.id === 0 && slot === 3) {
      if (combatant.move?.ollyHold) return false;
      if (
        combatant.hp <= 0 ||
        combatant.hp > hpAt(20) ||
        combatant.meter < 100 ||
        combatant.awake > 0 ||
        combatant.grabbed ||
        combatant.fall
      )
        return false;
      combatant.awake = 7;
      combatant.meter = 0;
      combatant.brain = 0;
      combatant.intent = 0;
      combatant.blockTime = 0;
      combatant.move = null;
      combatant.dash = 0;
      combatant.guard = false;
      spark(combatant.x, ground - combatant.y - 65, false, true);
      accents.push({
        serial: ++lastHit,
        x: combatant.x,
        y: ground - combatant.y - 65,
        dir: combatant.dir,
        color: '#ebfaff',
        style: 0,
        blocked: false,
        heavy: true,
        ultimate: true,
        time: 0,
      });
      return true;
    }
    if (
      fighters.some(
        /**
         * 부활 연출로 공격이 차단되는지 검사한다.
         * @name blocksAttackDuringRevival
         * @memberof engine
         * @static
         * @function
         * @param {Object} player - 검사할 파이터
         * @returns {boolean} 조건의 충족 여부
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (player) => player.revive > 0,
      ) ||
      combatant.hp <= 0 ||
      busy(combatant) ||
      (combatant.charge && !release)
    )
      return false;
    if (combatant.id === 7 && slot >= 2 && (combatant.y > 0 || combatant.vy > 0)) return false;
    if (
      combatant.y > 0 &&
      ((combatant.id === 6 && slot >= 1) ||
        (combatant.id === 5 && slot === 2) ||
        combatant.id === 3 ||
        (combatant.id === 2 && slot === 3))
    )
      return false;
    const inputSlot = slot;
    const hookLink =
      combatant.id === 5 &&
      !throwing &&
      combatant.move?.slot === 0 &&
      !combatant.move.throwing &&
      combatant.move.confirmed &&
      slot < 3 &&
      (slot !== 0 || combatant.move.hook < 2);
    const flow =
      hookLink ||
      (combatant.id === 4 &&
        slot < 3 &&
        !throwing &&
        combatant.move?.confirmed &&
        combatant.move.slot < 3 &&
        combatant.move.slot !== slot &&
        combatant.chain < 3);
    if (!release && !flow && combatant.repeatWait[inputSlot] > 0) return false;
    const previous = combatant.move;
    const follow = combatant.id === 3 && combatant.grip && slot > 0;
    if ((combatant.id === 3 && slot > 0 && !follow) || (combatant.grip && !follow)) return false;
    if (
      previous?.ollyHold ||
      (previous?.rush && (previous.confirmed || previous.elapsed < previous.runEnd)) ||
      (previous?.style === 7 && previous.slot === 1 && previous.index < 3) ||
      previous?.sequence ||
      previous?.kwonLift
    )
      return false;
    if (
      previous &&
      !flow &&
      ((combatant.id === 4 && slot < 3) ||
        !previous.confirmed ||
        previous.slot > 1 ||
        slot <= previous.slot ||
        throwing)
    )
      return false;
    if (combatant.id === 4 && slot === 3) {
      if (combatant.meter < 100 || combatant.y > 0) return false;
      combatant.meter = 0;
    } else if (slot === 3 && !release) {
      if (combatant.id !== 1 && combatant.meter < 100) return false;
      if (combatant.id === 1) {
        if (combatant.weaveWait > 0) return false;
        combatant.weave = slipDuration;
        combatant.weaveWait = 0.72;
        if (netRole === 'host') {
          combatant.weaveSeq = combatant === fighters[1] ? inputSeq : frameSeq + 1;
          lastSent = -Infinity;
        }
        combatant.guard = false;
        combatant.move = null;
        remember(combatant, 'evade');
        return true;
      }
      combatant.meter = 0;
      if (combatant.id === 5) {
        combatant.bonus = Math.min(0.5, combatant.contacts / 100);
        combatant.power = 10;
        combatant.move = null;
        combatant.guard = false;
        accents.push({
          serial: ++lastHit,
          x: combatant.x,
          y: ground - combatant.y - 2,
          dir: combatant.dir,
          style: 5,
          awakening: true,
          surge: true,
          ring: true,
          heavy: true,
          color: '#c282ff',
          duration: 0.58,
          time: 0,
        });
        return true;
      }
      if (combatant.id === 2) {
        combatant.sinceAttack = 0;
        combatant.charge = true;
        combatant.guard = false;
        combatant.low = false;
        combatant.move = null;
        return true;
      }
    }
    if (!previous) {
      combatant.chain = 0;
      combatant.sum = 0;
    }
    let style = combatant.id,
      copied = false;
    if (style === 0 && slot === 0 && combatant.copy && !throwing) {
      [style, slot] = combatant.copy;
      combatant.copy = null;
      copied = true;
    }
    const [range, base, wind, recovery, step, height] = styles[style][slot];
    const damage = (throwing ? 13 : base) * (combatant.boost ? 1.45 : 1);
    combatant.boost = false;
    const activeMove = {
      sourceSeq: netRole === 'host' && combatant === fighters[1] ? inputSeq : undefined,
      exitFrame: flow ? Math.min(23, Math.floor((previous.elapsed / previous.total) * 24)) : 0,
      from: flow ? previous.slot : -1,
      armed: combatant.id === 4 && combatant.kali > 0 && slot < 3,
      style,
      slot,
      inputSlot,
      range,
      damage,
      wind,
      step,
      height,
      elapsed: 0,
      marks: [wind],
      index: 0,
      total: wind + recovery,
      copied,
      throwing,
      follow,
      confirmed: false,
    };
    if (runnersHigh(combatant) && !throwing) {
      activeMove.runner = true;
      if (slot === 1) {
        activeMove.wind = wind * 0.72;
        activeMove.total = (wind + recovery) * 0.72;
        activeMove.height = 69;
      } else if (slot === 2) {
        const gap = ((preview ? fighters[0] : opponentOf(combatant)).x - combatant.x) * combatant.dir;
        // Limit enhanced knee to 100 travel + 50 reach, including larger opponents.
        activeMove.step = limit(gap - 32, 0, 100);
        activeMove.range = 50;
        activeMove.wind = 0.16 + activeMove.step / 1050;
        activeMove.total = activeMove.wind + 0.28;
        if (combatant.y === 0 && combatant.vy === 0) combatant.vy = 141;
      }
      activeMove.marks = [activeMove.wind];
    }
    if (flow && systema(combatant, activeMove) && systema(combatant, previous))
      activeMove.range = Math.max(activeMove.range, previous.range);
    activeMove.hook = hookLink && slot === 0 ? previous.hook + 1 : 0;
    if (style === 5 && slot === 0 && activeMove.hook === 2) activeMove.damage += 13;
    if (style === 7 && !throwing) {
      if (slot === 0) {
        activeMove.rush = true;
        activeMove.air = combatant.y > 0 || combatant.vy > 0;
        activeMove.runEnd = activeMove.air
          ? Math.max(0.12, ((combatant.y + 1) / 230) * attackRate + 0.04)
          : 0.38;
        activeMove.total = activeMove.runEnd + 0.14;
        activeMove.marks = [];
        if (activeMove.air) combatant.vy = -230;
      } else if (slot === 1) activeMove.marks = clawMarks.slice();
    }
    if (activeMove.armed) {
      activeMove.range += 17;
      activeMove.damage += 3;
    }
    if (style === 0 && slot === 1) activeMove.marks = [activeMove.total * 0.55];
    if (throwing)
      Object.assign(activeMove, {
        range: 36,
        wind: 0.27,
        total: 0.91,
        step: 4,
        height: 47,
        marks: [0.27],
      });
    if (follow) {
      activeMove.heldGuard = combatant.gripGuard;
      combatant.grip = false;
    }
    if (combatant.id === 2) combatant.sinceAttack = 0;
    combatant.guardGrace = 0;
    combatant.move = activeMove;
    combatant.charge = false;
    combatant.guard = combatant.low = combatant.walk = false;
    remember(combatant, 'attack', slot);
    sound('swing');
    return true;
  }
  /**
   * 피격 또는 방어 지점에 불꽃 입자를 생성한다.
   * @name spark
   * @memberof engine
   * @static
   * @function
   * @param {number} x - 가로 위치 또는 변위(픽셀)
   * @param {number} y - 세로 위치 또는 변위(픽셀)
   * @param {boolean} blocked - 가드로 막았는지 여부
   * @param {boolean} heavy - 강한 타격 효과 적용 여부
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function spark(x, y, blocked, heavy) {
    const count = heavy ? 20 : 11;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.3,
        s = 40 + Math.random() * 160;
      effects.push({
        x,
        y,
        dx: Math.cos(a) * s,
        dy: Math.sin(a) * s,
        life: 0.14 + Math.random() * 0.17,
        color: blocked ? '#8ffaff' : i % 2 ? '#ff962e' : '#fff9d3',
      });
    }
  }
  const clawMarks = [0.13, 0.31, 0.49];
  // Attack clock is accelerated by attackRate. The hold includes settling and recovery.
  const mountMarks = [0.23, 0.95, 1.16, 1.37, 1.58, 1.79, 2, 2.21, 2.42, 2.63, 2.84, 3.46];
  const mountEnd = 4.08,
    throwLength = 1.02;
  /**
   * 왕오춘의 붙잡기 상태와 후속 타격 시점을 동기화한다.
   * @name ollyCapture
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {Object} other - 상대 파이터의 현재 상태
   * @param {Object} activeMove - 현재 기술의 시간과 판정 정보
   * @param {string} kind - 구속 연출 종류
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function ollyCapture(combatant, other, activeMove, kind) {
    releaseGrip(other);
    Object.assign(other, {
      grabbed: true,
      move: null,
      guard: false,
      low: false,
      charge: false,
      walk: false,
      dash: 0,
      vy: 0,
      guardGrace: 0,
      stun: 0,
      thrown: 0,
    });
    Object.assign(activeMove, {
      ollyHold: kind,
      follow: true,
      startX: combatant.x,
      gripX: other.x,
      gripY: other.y,
    });
    if (kind === 'mount') {
      activeMove.marks = mountMarks.slice();
      activeMove.total = mountEnd;
    } else {
      activeMove.marks.push(activeMove.wind + throwLength * 0.76);
      activeMove.total = activeMove.wind + throwLength;
    }
  }
  /**
   * 거리와 높이 및 가드 조건을 판정해 피해와 넉백을 적용한다.
   * @name strike
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {Object} other - 상대 파이터의 현재 상태
   * @param {Object} activeMove - 현재 기술의 시간과 판정 정보
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function strike(combatant, other, activeMove) {
    if (other.revive > 0 || other.hp <= 0) return;
    const gap = Math.abs(other.x - combatant.x),
      altitude = other.y - combatant.y;
    const missed =
      other.fall ||
      (!activeMove.follow && other.dash > 0.055) ||
      (activeMove.throwing && (other.y > 3 || other.stun > 0 || other.thrown > 0));
    const knee = activeMove.runner && activeMove.slot === 2;
    const reachTolerance = knee || (activeMove.style === 6 && activeMove.slot === 1) ? 1e-8 : 0;
    if (
      !activeMove.follow &&
      (missed ||
        gap > activeMove.range + (!knee && other.id === 6 ? 5 : 0) + reachTolerance ||
        altitude > activeMove.height + (other.id === 6 ? 12 : 5) ||
        altitude < -38 ||
        (other.low && activeMove.height >= 61 && altitude >= 0))
    ) {
      if (!activeMove.confirmed && activeMove.index === activeMove.marks.length - 1) {
        activeMove.total += 0.17 + 0.07 * activeMove.slot;
        message = '헛침';
        messageTime = 0.28;
      }
      return;
    }
    const olly = activeMove.style === 7 && !activeMove.throwing,
      throwOlly = olly && activeMove.slot === 2,
      mount = olly && activeMove.slot === 3;
    if (
      (throwOlly || mount) &&
      !activeMove.follow &&
      (Math.abs(altitude) > 15 || other.grabbed || other.thrown > 0 || other.regrabWait > 0)
    )
      return;
    if (other.weave > 0 && !activeMove.follow) {
      other.boost = true;
      return;
    }
    if (!activeMove.throwing && activeMove.style === 3 && activeMove.slot === 0) {
      if (Math.abs(altitude) > 25 || other.thrown > 0 || other.fall || other.regrabWait > 0) return;
      combatant.grip = true;
      combatant.gripTime = 0.85;
      combatant.gripGuard = other.guard;
      combatant.move = null;
      other.grabbed = true;
      other.move = null;
      other.charge = false;
      other.vy = 0;
      other.guard = false;
      other.low = false;
      other.walk = false;
      return;
    }
    if (activeMove.style === 4 && activeMove.slot === 3 && !activeMove.throwing) {
      activeMove.total = activeMove.wind + 0.68;
      combatant.kali = 4 + (activeMove.total - activeMove.wind) / attackRate;
      other.stun = Math.max(other.stun, 0.12);
      spark(other.x, ground - other.y - 72, true, false);
      return;
    }
    if (throwOlly && !activeMove.ollyHold) {
      ollyCapture(combatant, other, activeMove, 'throw');
      return;
    }
    const kwon = activeMove.style === 6 && !activeMove.throwing,
      lift = kwon && activeMove.slot === 2,
      boxing = kwon && activeMove.slot === 3;
    if (lift && !activeMove.kwonLift) {
      if (other.grabbed || other.regrabWait > 0 || Math.abs(altitude) > 16) return;
      releaseGrip(other);
      Object.assign(other, {
        grabbed: true,
        move: null,
        guard: false,
        low: false,
        charge: false,
        walk: false,
        dash: 0,
        vy: 0,
        guardGrace: 0,
      });
      Object.assign(activeMove, {
        kwonLift: true,
        follow: true,
        gripX: other.x,
        gripY: other.y,
        total: activeMove.wind + 1.05,
      });
      activeMove.marks.push(activeMove.wind + 1.05 * 0.78);
      return;
    }
    const kimThrow = activeMove.style === 5 && activeMove.slot === 2 && !activeMove.throwing;
    if (kimThrow && !activeMove.slam) {
      if (Math.abs(altitude) > 15 || other.grabbed || other.regrabWait > 0) {
        activeMove.total += 0.2;
        return;
      }
      releaseGrip(other);
      other.grabbed = true;
      other.headPivot = true;
      other.move = null;
      other.guard = other.low = other.charge = false;
      other.vy = other.dash = 0;
      activeMove.slam = true;
      activeMove.follow = true;
      activeMove.total = activeMove.wind + 1.12;
      activeMove.marks.push(activeMove.wind + 1.12 * 0.77);
      return;
    }
    const grapple = activeMove.throwing || activeMove.style === 3 || kimThrow || lift || throwOlly;
    const pierce =
      throwOlly ||
      lift ||
      kimThrow ||
      activeMove.throwing ||
      (activeMove.style === 3 &&
        activeMove.slot >= 2 &&
        (activeMove.follow || (gap <= 40 && Math.abs(altitude) < 20)));
    const blocked = (activeMove.follow ? activeMove.heldGuard : other.guard) && !pierce;
    if (activeMove.follow && !boxing && !activeMove.ollyHold) {
      other.grabbed = false;
      other.regrabWait = 0.48;
      other.vy = 0;
      if (blocked) {
        other.y = 0;
        other.tilt = 0;
      }
    }
    let damage =
      activeMove.damage *
      (combatant.power > 0 ? 1 + combatant.bonus : 1) *
      (runnersHigh(combatant) ? 1.15 : 1);
    if (boxing && activeMove.index === 9) damage *= 4;
    if (olly && activeMove.slot === 1 && activeMove.index === 2) damage *= 1.8;
    if (mount && activeMove.index > 0) damage *= activeMove.index === 11 ? 3.5 : 0.75;
    const forcedFall =
      (mount && activeMove.index === 0) ||
      grapple ||
      (activeMove.style === 2 && activeMove.slot === 3) ||
      (boxing && activeMove.index === 9);
    const resist = resistance(other),
      originalX = other.x;
    if (other.id === 6 && forcedFall) damage *= 0.5;
    if (other.id === 1) damage *= grapple ? 1.6 : 0.55;
    const punish = other.move && other.move.index >= other.move.marks.length;
    if (blocked) {
      damage = 0;
      activeMove.total += activeMove.slot >= 2 ? 0.3 : 0.09;
      other.blockStun = 0.045;
      if (other.id === 0) other.copy = [activeMove.style, activeMove.slot];
      other.x += combatant.dir * 3 * resist;
    } else {
      damage *= (boxing || mount ? 1 : Math.max(0.48, 1 - 0.17 * combatant.chain)) * (punish ? 1.25 : 1);
      // Same-button restarts leave a response window. Other confirmed follow-ups are available immediately.
      if (!activeMove.rush)
        combatant.repeatWait[activeMove.inputSlot] = Math.max(
          combatant.repeatWait[activeMove.inputSlot],
          activeMove.slot < 2 ? 0.53 : 0.58,
        );
      if (other.id === 7) {
        other.painDefense = Math.max(0, other.painDefense - 5);
        damage = Math.round(damage * (100 - other.painDefense)) / 100;
      }
      combatant.chain++;
      combatant.sum = Number((combatant.sum + (other.id === 7 ? damage : Math.round(damage))).toFixed(2));
      activeMove.confirmed = !grapple;
      if (combatant.id !== 4) {
        if (combatant === fighters[0]) buffer = null;
        else remoteBuffer = null;
      }
      if (combatant.id === 5) combatant.contacts++;
      if (other.id === 5) other.contacts++;
      if (!boxing && !mount) gain(combatant, 8 + damage * 0.45);
      const armor =
        other.move?.style === 6 &&
        other.move.slot === 1 &&
        other.move.elapsed >= 0.08 &&
        other.move.elapsed <= other.move.wind + 0.04 &&
        !grapple &&
        !boxing &&
        !mount &&
        activeMove.damage <= 10;
      releaseGrip(other);
      other.charge = false;
      if (!armor) other.move = null;
      other.stun = activeMove.slot < 2 ? 0.3 : 0.18;
      const push =
        activeMove.style === 2 && activeMove.slot === 3
          ? activeMove.runner
            ? 175
            : 94
          : activeMove.throwing
            ? 42
            : grapple
              ? 10
              : activeMove.runner && activeMove.slot === 0
                ? 11
                : 6;
      other.x += combatant.dir * push;
      other.reaction =
        activeMove.style === 5 && !activeMove.throwing
          ? activeMove.slot === 0
            ? ['hookLeft', 'hookRight', 'hookHeavy'][activeMove.hook]
            : activeMove.slot === 1
              ? 'spinKick'
              : null
          : null;
      other.reactionDuration = activeMove.slot === 1 || activeMove.hook === 2 ? 0.29 : 0.3;
      if (activeMove.style === 0 && activeMove.slot === 2) other.x += combatant.dir * 24;
      if (
        activeMove.style === 5 &&
        !activeMove.throwing &&
        (activeMove.slot === 1 || activeMove.hook === 2)
      ) {
        other.x += combatant.dir * (activeMove.hook === 2 ? 18 : 11);
        other.stun = 0.29;
      }
      if (kwon && activeMove.slot < 2) other.x += combatant.dir * (activeMove.slot === 0 ? 35 : 29);
      if (mount) {
        if (!activeMove.ollyHold) ollyCapture(combatant, other, activeMove, 'mount');
        other.x = originalX;
        other.stun = 0;
      } else if (throwOlly) {
        other.y = 0;
        other.vy = 0;
        other.tilt = 0;
        activeMove.impacted = true;
        for (let i = -4; i <= 4; i++)
          effects.push({
            x: other.x + 2 * i,
            y: ground - 2,
            dx: i * 31,
            dy: -35 - Math.abs(i) * 8,
            life: 0.26,
            color: i % 2 ? '#b69787' : '#e6d1b6',
          });
      } else if (olly && activeMove.slot === 1) {
        other.x = originalX + combatant.dir * (activeMove.index === 2 ? 22 : 1);
        other.stun = activeMove.index === 2 ? 0.24 : 0.17;
      } else if (activeMove.rush) {
        other.x = originalX;
        other.stun = 0.09;
        activeMove.runEnd = Math.max(activeMove.runEnd, activeMove.elapsed + 0.17);
        activeMove.total = activeMove.runEnd + rushHitRecovery;
      } else if (boxing) {
        if (!activeMove.sequence) {
          activeMove.sequence = true;
          activeMove.follow = true;
          activeMove.gripX = originalX;
          activeMove.gripY = other.y;
          activeMove.marks = boxMarks.slice();
          activeMove.total = boxMarks[9] + 0.39;
        }
        other.x = originalX;
        other.grabbed = activeMove.index < 9;
        Object.assign(other, {
          guard: false,
          guardGrace: 0,
          low: false,
          walk: false,
          dash: 0,
          vy: 0,
        });
        if (activeMove.index === 9) {
          other.fall = {
            kind: 1,
            phase: 'air',
            vx: combatant.dir * 360 * resist,
            spin: -4,
            time: 0,
            bounced: false,
          };
          other.vy = 139;
          other.regrabWait = 0.48;
          activeMove.follow = false;
        }
      } else if (lift) {
        for (let i = -4; i <= 4; i++)
          effects.push({
            x: other.x + i * 2,
            y: ground - 2,
            dx: i * 33,
            dy: -32 - Math.abs(i) * 9,
            life: 0.25,
            color: i % 2 ? '#a88e7b' : '#deccb1',
          });
        other.y = 0;
        other.vy = 0;
        other.grabbed = false;
        other.tilt = -1.5;
        other.fall = {
          kind: 3,
          phase: 'down',
          vx: combatant.dir * 48 * resist,
          time: 0,
        };
        activeMove.follow = false;
      } else if (kimThrow) {
        other.grabbed = true;
        activeMove.impacted = true;
        activeMove.follow = false;
      } else if (activeMove.follow) {
        const kind = activeMove.slot;
        other.fall = {
          kind,
          phase: 'air',
          vx: combatant.dir * [0, 64, -176, 76][kind],
          spin: [0, -4.8, 4.2, -1.4][kind],
          time: 0,
          bounced: false,
        };
        other.y = Math.max(other.y, [0, 3, 16, 6][kind]);
        other.vy = [0, 51, 91, -230][kind];
      } else if (grapple || (activeMove.style === 2 && activeMove.slot === 3)) {
        other.thrown = 0.42;
        other.vy = activeMove.style === 2 ? 215 : activeMove.throwing ? 185 : 65;
      } else if (activeMove.style === 1 && activeMove.slot === 2) {
        other.vy = 145;
      }
      if (other.id === 6) {
        other.x = originalX + (other.x - originalX) * resist;
        if (!kwon && other.fall) other.fall.vx *= resist;
        if (!grapple && !boxing) other.stun *= 0.22 + 0.78 * resist;
      }
      if (armor) {
        other.stun = 0;
        other.x = originalX;
        other.vy = 0;
      }
    }
    other.hp = Math.max(
      0,
      other.id === 7 ? Number((other.hp - damage).toFixed(2)) : other.hp - Math.round(damage),
    );
    if (
      other.id === 5 &&
      other.hp === 0 &&
      other.revivals < 5 &&
      Math.random() < (5 - other.revivals) / 10
    ) {
      other.revivals++;
      other.revive = 1.08;
      other.fall = null;
      other.grabbed = other.headPivot = false;
      other.tilt = 0;
      other.y = 0;
      other.vy = 0;
      other.stun = other.thrown = other.blockStun = 0;
      other.guard = false;
    }
    if (other.hp <= 0) clearCapture(combatant, other);
    message = blocked
      ? other.id === 0
        ? 'COPY READY'
        : 'GUARD'
      : (activeMove.copied ? '카피 · ' : '') +
        (activeMove.runner && activeMove.slot === 1 ? '하이킥' : names[activeMove.style][activeMove.slot]);
    if (!blocked)
      message =
        (punish ? '반격 · ' : '') +
        (activeMove.throwing ? '잡기' : message) +
        (combatant.chain > 1 ? '　' + combatant.chain + ' HIT' : '');
    if (practice && combatant === fighters[0])
      window.showPracticeHit(
        blocked ? '가드됨' : message + ' · 누적 ' + combatant.sum,
        other.id === 7 ? damage : Math.round(damage),
        blocked,
      );
    messageTime = 0.52;
    const impactX =
      mount && activeMove.index > 0 ? combatant.x + combatant.dir * 29 : other.x - combatant.dir * 7;
    const impactY = throwOlly
      ? ground - 3
      : mount && activeMove.index > 0
        ? ground - 13
        : ground - other.y - Math.min(activeMove.height, other.low ? 38 : 70);
    spark(impactX, impactY, blocked, activeMove.slot >= 2);
    accents.push({
      serial: ++lastHit,
      x: impactX,
      y: olly
        ? impactY
        : kimThrow || lift || (!boxing && activeMove.follow && activeMove.slot >= 2)
          ? ground - 4
          : impactY,
      claw: olly && activeMove.slot < 2 && !blocked ? activeMove.index + 1 : 0,
      ultimate:
        activeMove.slot === 3 && (!boxing || activeMove.index === 9) && (!mount || activeMove.index === 11),
      dir: combatant.dir,
      surge: !blocked && combatant.id === 5 && combatant.power > 0,
      duration: !blocked && combatant.id === 5 && combatant.power > 0 ? (kimThrow ? 0.38 : 0.25) : 0.2,
      ring: throwOlly || kimThrow || (kwon && !blocked && (!boxing || activeMove.index === 9)),
      color: blocked
        ? '#aaf8ff'
        : activeMove.style === 5 && combatant.power <= 0
          ? '#ffcd90'
          : signatures[activeMove.style],
      style: activeMove.style,
      blocked,
      heavy: activeMove.slot >= 2,
      time: 0,
    });
    sound(blocked ? 'guard' : 'hit', activeMove.slot >= 2);
    freeze = blocked
      ? 0.024
      : systema(combatant, activeMove) && combatant.chain < 3
        ? 0.016
        : activeMove.slot >= 2
          ? 0.054
          : 0.032;
    shake = blocked ? 1 : activeMove.slot === 3 ? 9 : activeMove.slot >= 2 ? 5 : 3;
    if (mount && !blocked) {
      freeze = activeMove.index === 11 ? 0.075 : activeMove.index === 0 ? 0.04 : 0.014;
      shake = activeMove.index === 11 ? 9 : activeMove.index === 0 ? 5 : 2;
    }
    if (kwon && !blocked) {
      freeze = boxing && activeMove.index < 9 ? 0.021 : lift || boxing ? 0.09 : 0.059;
      shake = boxing && activeMove.index < 9 ? 2 : lift || boxing ? 9 : 6;
    }
    if (
      !blocked &&
      activeMove.style === 5 &&
      (activeMove.slot === 1 || activeMove.hook === 2 || kimThrow)
    ) {
      freeze = kimThrow ? 0.09 : 0.06;
      shake = kimThrow ? 8 : 5;
    }
    // Mark confirmed heavy hits only. Rapid intermediate strikes have low shake.
    if (!blocked && shake >= 5) accents[accents.length - 1].impact = shake;
  }
  const boxMarks = [0.24, 0.43, 0.65, 0.91, 1.1, 1.32, 1.58, 1.77, 1.99, 2.55];
  /**
   * 연속 타격의 현재 박자와 자세 진행률을 계산한다.
   * @name boxingPose
   * @memberof engine
   * @static
   * @function
   * @param {Object} activeMove - 현재 기술의 시간과 판정 정보
   * @returns {Object} 결과 데이터
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function boxingPose(activeMove) {
    let beat = 0;
    while (beat < 9 && activeMove.elapsed > boxMarks[beat] + 0.055) beat++;
    const start = beat ? boxMarks[beat - 1] + 0.055 : 0,
      hit = boxMarks[beat];
    return {
      beat,
      phase:
        activeMove.elapsed < hit
          ? 0.65 * limit((activeMove.elapsed - start) / (hit - start), 0, 1)
          : 0.65 + 0.35 * limit((activeMove.elapsed - hit) / (beat === 9 ? 0.39 : 0.055), 0, 1),
    };
  }
  /**
   * 남은 체력에 따른 밀림 저항 계수를 구한다.
   * @name resistance
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @returns {number} 계산한 수치
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function resistance(combatant) {
    if (combatant.id !== 6) return 1;
    const hp = combatant.hp / combatant.maxHP;
    return hp > 0.7 ? 0.9 : hp > 0.4 ? 0.75 : hp > 0.2 ? 0.55 : 0.35;
  }
  /**
   * 잡힌 상대의 상태와 잡기 동작을 해제한다.
   * @name clearCapture
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {Object} other - 상대 파이터의 현재 상태
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function clearCapture(combatant, other) {
    if (!combatant.move?.sequence && !combatant.move?.kwonLift && !combatant.move?.ollyHold) return;
    combatant.move = null;
    other.grabbed = false;
    other.headPivot = false;
    other.tilt = 0;
    other.y = 0;
    other.vy = 0;
  }
  const guardWindow = 0.18;
  /**
   * 현재 자세에서 가드를 시작하거나 유지할 수 있는지 검사한다.
   * @name updateGuard
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {boolean} held - 가드 유지 여부
   * @param {number} deltaSeconds - 직전 갱신 이후 경과한 초
   * @returns {boolean} 조건의 충족 여부
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function updateGuard(combatant, held, deltaSeconds) {
    combatant.guardGrace = held ? guardWindow : Math.max(0, combatant.guardGrace - deltaSeconds);
    const requested = held || combatant.guardGrace > 0;
    if (
      !requested ||
      combatant.y > 0 ||
      combatant.vy > 0 ||
      combatant.stun > 0 ||
      combatant.thrown > 0 ||
      combatant.fall ||
      combatant.grabbed ||
      combatant.grip ||
      combatant.charge ||
      combatant.dash > 0 ||
      combatant.weave > 0
    )
      return false;
    if (combatant.move) {
      if (
        !held ||
        combatant.move.ollyHold ||
        (combatant.move.rush &&
          (combatant.move.confirmed || combatant.move.elapsed < combatant.move.runEnd)) ||
        combatant.move.sequence ||
        combatant.move.kwonLift ||
        combatant.move.slam ||
        combatant.move.follow ||
        combatant.move.index < combatant.move.marks.length ||
        combatant.move.total - combatant.move.elapsed > 0.16
      )
        return false;
      combatant.move = null;
    }
    return true;
  }
  /**
   * 한 시간 간격 동안 물리와 기술 진행 및 입력을 반영한다.
   * @name stepFighter
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {Object} other - 상대 파이터의 현재 상태
   * @param {number} deltaSeconds - 직전 갱신 이후 경과한 초
   * @param {number} moveIntent - 이동 입력 방향
   * @param {boolean} guard - 가드 입력 여부
   * @param {boolean} crouch - 앉기 입력 여부
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function stepFighter(combatant, other, deltaSeconds, moveIntent, guard, crouch) {
    if (combatant.hp <= 0 || other.revive > 0) return;
    if (combatant.id === 2 && !combatant.move && !combatant.charge)
      combatant.sinceAttack = Math.min(stanceDelay + stanceLift, combatant.sinceAttack + deltaSeconds);
    guard = updateGuard(combatant, guard, deltaSeconds);
    combatant.guard = guard;
    for (let i = 0; i < 4; i++)
      combatant.repeatWait[i] = Math.max(0, combatant.repeatWait[i] - deltaSeconds);
    if (!combatant.fall && !combatant.grabbed)
      combatant.regrabWait = Math.max(0, combatant.regrabWait - deltaSeconds);
    combatant.kali = Math.max(0, combatant.kali - deltaSeconds);
    combatant.dashWait -= deltaSeconds;
    combatant.weaveWait -= deltaSeconds;
    if (combatant.grabbed) return;
    if (combatant.fall) {
      const fall = combatant.fall;
      fall.time += deltaSeconds;
      combatant.x = limit(combatant.x + fall.vx * deltaSeconds, 23, 617);
      if (fall.phase === 'air') {
        combatant.vy -= 780 * deltaSeconds;
        combatant.y += combatant.vy * deltaSeconds;
        combatant.tilt = limit(combatant.tilt + fall.spin * deltaSeconds, -1.58, 1.58);
        if (combatant.y <= 0) {
          combatant.y = 0;
          const speed = -combatant.vy;
          if (!fall.bounced) {
            spark(combatant.x, ground - 2, false, fall.kind === 3);
            shake = Math.max(shake, fall.kind === 3 ? 7 : 2);
          }
          if (fall.kind === 3 && !fall.bounced) {
            fall.bounced = true;
            combatant.vy = Math.min(100, speed * 0.36);
            fall.vx *= 0.7;
          } else {
            fall.phase = 'down';
            fall.time = 0;
            combatant.vy = 0;
            fall.vx *= 0.45;
          }
        }
      } else {
        fall.vx *= Math.exp(-11 * deltaSeconds);
        const sign = fall.kind === 2 ? 1 : -1;
        if (fall.phase === 'down') {
          combatant.tilt += (sign * 1.53 - combatant.tilt) * Math.min(1, deltaSeconds * 23);
          if (fall.time > [0, 0.18, 0.26, 0.36][fall.kind]) {
            fall.phase = 'rise';
            fall.time = 0;
            fall.start = combatant.tilt;
          }
        } else {
          const t = limit(fall.time / 0.24, 0, 1);
          combatant.tilt = fall.start * (1 - t * t * (3 - 2 * t));
          if (t === 1) {
            combatant.tilt = 0;
            combatant.fall = null;
            combatant.stun = 0;
          }
        }
      }
      return;
    }
    if (combatant.weave > 0) {
      combatant.weave = Math.max(0, combatant.weave - deltaSeconds);
      return;
    }
    if (combatant.grip) {
      combatant.gripTime -= deltaSeconds;
      if (combatant.gripTime <= 0) releaseGrip(combatant);
      combatant.walk = false;
      return;
    }
    if (combatant.charge) {
      combatant.walk = false;
      return;
    }
    if (combatant.dash > 0) {
      combatant.x +=
        combatant.dashDir *
        dashSpeed(combatant.id) *
        movementRate(combatant) *
        Math.min(deltaSeconds, combatant.dash);
      combatant.dash -= deltaSeconds;
      combatant.walk = true;
      return;
    }
    combatant.anim += deltaSeconds;
    combatant.stun -= deltaSeconds;
    combatant.thrown -= deltaSeconds;
    const lastY = combatant.y;
    combatant.y = Math.max(0, combatant.y + combatant.vy * deltaSeconds);
    combatant.vy = combatant.y > 0 ? combatant.vy - 680 * deltaSeconds : 0;
    combatant.blockStun -= deltaSeconds;
    combatant.walk = false;
    combatant.guard = false;
    combatant.low = false;
    if (combatant.stun > 0 || combatant.thrown > 0) return;
    if (combatant.blockStun > 0) {
      combatant.guard = guard && combatant.y === 0;
      return;
    }
    if (combatant.move) {
      let m = combatant.move;
      if (m.confirmed && m.pending?.length) {
        const [next, ...remaining] = m.pending;
        if (attack(combatant, next)) {
          m = combatant.move;
          m.pending = remaining;
        }
      }
      const previous = m.elapsed;
      const tempo = systema(combatant, m) ? (m.from >= 0 ? 1.65 : 1.18) : 1;
      m.elapsed += deltaSeconds * attackRate * tempo;
      const travel = Math.min(m.elapsed, m.wind + 0.04) - Math.min(previous, m.wind + 0.04);
      if (m.runner && m.slot === 2) {
        /**
         * 강화 니킥의 준비 시간이 끝난 뒤 돌진 비율을 계산한다.
         * @name kneeProgress
         * @memberof engine
         * @static
         * @function
         * @param {number} t - 동작 시각 또는 정규화한 진행률
         * @returns {number} 계산한 수치
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        const progress = (t) => limit((t - 0.045) / (m.wind - 0.045), 0, 1);
        const stride = m.step * (progress(m.elapsed) - progress(previous));
        const room = Math.max(0, (other.x - combatant.x) * combatant.dir - 32);
        combatant.x = limit(combatant.x + combatant.dir * Math.min(stride, room), 23, 617);
      } else if (m.rush) {
        const elapsedRun = Math.min(m.elapsed, m.runEnd) - Math.min(previous, m.runEnd);
        const timeInAir =
          m.air && lastY > 0 && combatant.y === 0 ? Math.min(1, lastY / (deltaSeconds * 230)) : 1;
        const distance = elapsedRun * 365 * timeInAir;
        const gap = (other.x - combatant.x) * combatant.dir;
        combatant.x = limit(combatant.x + combatant.dir * distance, 23, 617);
        if (
          !m.index &&
          m.elapsed >= m.wind &&
          previous < m.runEnd &&
          gap >= -5 &&
          gap <= m.range + distance &&
          Math.abs(other.y - combatant.y) < 38
        ) {
          m.marks.push(m.elapsed);
          strike(combatant, other, m);
          m.index++;
          if (other.guard && !m.confirmed) {
            m.runEnd = m.elapsed;
            m.total = m.elapsed + 0.26;
          }
        }
        if (m.confirmed && previous < m.runEnd) {
          // At a wall the struck fighter yields ground as the rush crosses.
          const edge = combatant.dir > 0 ? 617 : 23;
          if (Math.abs(edge - combatant.x) < 29 && Math.abs(edge - other.x) < 29)
            other.x -= combatant.dir * Math.min(distance, 29 - Math.abs(edge - other.x));
        }
        if (m.air) {
          combatant.vy = combatant.y > 0 ? -230 : 0;
          if (combatant.y === 0 && previous < m.runEnd) {
            m.runEnd = m.elapsed;
            m.total = m.elapsed + (m.confirmed ? rushHitRecovery : 0.14);
          }
        }
      } else if (m.style === 6 && m.slot === 1 && !m.throwing) {
        /**
         * 돌진 기술의 이동 구간을 정규화한다.
         * @name chargeProgress
         * @memberof engine
         * @static
         * @function
         * @param {number} t - 동작 시각 또는 정규화한 진행률
         * @returns {number} 계산한 수치
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        const ramp = (t) => limit((t - 0.12) / (m.wind - 0.12), 0, 1);
        const stride = m.step * (ramp(m.elapsed) - ramp(previous));
        const room = Math.max(0, (other.x - combatant.x) * combatant.dir - 29);
        combatant.x +=
          combatant.dir * (Math.abs(other.y - combatant.y) < 50 ? Math.min(room, stride) : stride);
        if (!m.index && stride > 0 && room <= stride && Math.abs(other.y - combatant.y) < 50)
          m.marks[0] = m.elapsed;
        if (m.elapsed >= 0.12 && previous < m.wind)
          effects.push({
            x: combatant.x - combatant.dir * 13,
            y: ground - 2,
            dx: -combatant.dir * 55,
            dy: -25,
            life: 0.16,
            color: '#bd9e88',
          });
      } else combatant.x += (combatant.dir * m.step * travel) / (m.wind + 0.04);
      while (m.index < m.marks.length && m.elapsed >= m.marks[m.index]) {
        strike(combatant, other, m);
        m.index++;
      }
      if (m.elapsed >= m.total) {
        if (m.ollyHold) {
          clearCapture(combatant, other);
          other.regrabWait = 0.48;
          other.fall = {
            kind: 2,
            phase: 'rise',
            time: 0,
            vx: 0,
            start: -1.48,
          };
        } else combatant.move = null;
      }
    } else {
      combatant.dir = other.x >= combatant.x ? 1 : -1;
      if (guard && !combatant.wasGuard && combatant.y === 0) remember(combatant, 'guard');
      combatant.wasGuard = guard;
      combatant.guard = guard && combatant.y === 0;
      combatant.low = crouch && combatant.y === 0 && !guard;
      combatant.walk = !!moveIntent && !combatant.guard && !combatant.low;
      if (combatant.walk)
        combatant.x += moveIntent * walkSpeed(combatant.id) * movementRate(combatant) * deltaSeconds;
    }
  }
  /**
   * 난이도와 거리를 바탕으로 CPU의 다음 입력을 결정한다.
   * @name cpu
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {Object} other - 상대 파이터의 현재 상태
   * @param {number} deltaSeconds - 직전 갱신 이후 경과한 초
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function cpu(combatant, other, deltaSeconds) {
    const distance = Math.abs(combatant.x - other.x);
    combatant.brain -= deltaSeconds;
    combatant.blockTime -= deltaSeconds;
    if (combatant.charge) {
      attack(combatant, 3, false, true);
    }
    if (combatant.grip) {
      attack(combatant, combatant.meter >= 100 ? 3 : 2);
    }
    if (combatant.brain <= 0) {
      const easy = difficulty === 'easy',
        normal = difficulty === 'normal';
      combatant.brain = easy
        ? 0.43 + Math.random() * 0.28
        : normal
          ? 0.22 + Math.random() * 0.14
          : 0.08 + Math.random() * 0.1;
      const threat = other.move,
        recover = threat && threat.index >= threat.marks.length;
      combatant.intent = 0;
      if ((easy || normal) && distance < 72 && Math.random() < (easy ? 0.43 : 0.16)) combatant.intent = 0;
      else if (combatant.id === 7 && other.guard && distance <= 40) attack(combatant, 2);
      else if (combatant.id === 7 && combatant.meter >= 100 && distance <= 49) attack(combatant, 3);
      else if (combatant.id === 7 && distance > 55 && distance < 135) attack(combatant, 0);
      else if (combatant.id === 6 && distance < 55 && combatant.meter >= 100) attack(combatant, 3);
      else if (combatant.id === 6 && other.guard && distance <= 44) attack(combatant, 2);
      else if (combatant.id === 5 && combatant.meter >= 100 && combatant.power <= 0) attack(combatant, 3);
      else if (combatant.id === 0 && combatant.hp <= hpAt(20) && combatant.meter >= 100)
        attack(combatant, 3);
      else if (combatant.id === 4 && distance < 48 && combatant.meter >= 100) attack(combatant, 3);
      else if (combatant.id === 2 && combatant.meter >= 100 && distance < 70) attack(combatant, 3);
      else if (combatant.id === 1 && threat && !recover && distance < 68 && combatant.weaveWait <= 0)
        attack(combatant, 3);
      else if (combatant.id === 3 && !combatant.grabbed && !combatant.move) {
        if (distance <= styles[3][0][0]) attack(combatant, 0);
        else combatant.intent = combatant.dir;
      } else if (
        combatant.id === 5 &&
        combatant.move?.confirmed &&
        combatant.move.slot === 0 &&
        combatant.move.hook < 2
      )
        attack(combatant, 0);
      else if (combatant.move?.confirmed && combatant.move.slot < 2)
        attack(combatant, combatant.move.slot + 1);
      else if (other.guard && distance <= 36) attack(combatant, 0, true);
      else if (threat && !recover && distance < 85) {
        if (threat.throwing || Math.random() < 0.23) evade(combatant);
        else combatant.blockTime = 0.24;
      } else if (recover && distance <= 63) attack(combatant, distance < 49 ? 0 : 1);
      else if (distance > 54 || other.guard) combatant.intent = combatant.dir;
      else if (Math.random() < 0.24) combatant.intent = -combatant.dir;
      else attack(combatant, distance > 45 ? 1 : Math.random() < 0.65 ? 0 : 2);
    }
    stepFighter(combatant, other, deltaSeconds, combatant.intent, combatant.blockTime > 0, false);
  }
  /**
   * 무의식 상태에서 상대 행동 기록에 맞춰 자동으로 대응한다.
   * @name instinct
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {Object} other - 상대 파이터의 현재 상태
   * @param {number} deltaSeconds - 직전 갱신 이후 경과한 초
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function instinct(combatant, other, deltaSeconds) {
    const gap = Math.abs(combatant.x - other.x),
      threat = other.move;
    combatant.brain -= deltaSeconds;
    combatant.blockTime -= deltaSeconds;
    if (combatant.brain <= 0) {
      combatant.brain = 0.045;
      combatant.intent = 0;
      const recent = other.history.filter(
        /**
         * 최근 16초 이내의 행동만 남긴다.
         * @name isRecentAction
         * @memberof engine
         * @static
         * @function
         * @param {Object} entry - 최근 행동 기록
         * @returns {boolean} 조건의 충족 여부
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (entry) => age - entry.time < 16,
      );
      /**
       * 최근 기록에서 지정한 행동의 횟수를 센다.
       * @name tally
       * @memberof engine
       * @static
       * @function
       * @param {string} type - 처리할 동작이나 메시지의 종류
       * @returns {number} 계산한 수치
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      const tally = (type) =>
        recent.filter(
          /**
           * 집계하려는 행동 유형과 일치하는지 검사한다.
           * @name matchesActionType
           * @memberof engine
           * @static
           * @function
           * @param {Object} entry - 분류할 행동
           * @returns {boolean} 조건의 충족 여부
           * @throws {Error} 직접 발생시키는 예외는 없다.
           */
          (entry) => entry.type === type,
        ).length;
      const defensive = tally('guard') > tally('evade') && tally('guard') >= 2;
      const repeated = recent
        .filter(
          /**
           * 연속 기술 예측에 필요한 공격만 추린다.
           * @name isAttackRecord
           * @memberof engine
           * @static
           * @function
           * @param {Object} entry - 검사할 행동
           * @returns {boolean} 조건의 충족 여부
           * @throws {Error} 직접 발생시키는 예외는 없다.
           */
          (entry) => entry.type === 'attack',
        )
        .slice(-3);
      const predicted =
        repeated.length >= 2 &&
        repeated.every(
          /**
           * 직전 기술의 반복 사용 여부를 판정한다.
           * @name isRepeatedMove
           * @memberof engine
           * @static
           * @function
           * @param {Object} entry - 비교할 공격 기록
           * @returns {boolean} 조건의 충족 여부
           * @throws {Error} 직접 발생시키는 예외는 없다.
           */
          (entry) => entry.slot === repeated[0].slot,
        );
      if (threat && threat.index === 0 && gap < threat.range + 14) {
        if (threat.throwing || threat.style === 3) evade(combatant);
        else combatant.blockTime = 0.2;
      } else if (combatant.move?.confirmed && combatant.move.slot < 2)
        attack(combatant, combatant.move.slot + 1);
      else if (other.guard || (defensive && gap < 37)) {
        if (gap <= 36) attack(combatant, 0, true);
        else combatant.intent = combatant.dir;
      } else if (gap > 62) combatant.intent = combatant.dir;
      else if (other.weave > 0 || other.dash > 0) combatant.intent = combatant.dir;
      else if (threat || other.stun > 0) attack(combatant, gap < 51 ? 0 : 1);
      else if (predicted && gap < 56 && age - repeated.at(-1).time < 0.5) combatant.blockTime = 0.08;
      else attack(combatant, gap < 52 ? 0 : 1);
    }
    stepFighter(combatant, other, deltaSeconds, combatant.intent, combatant.blockTime > 0, false);
  }
  /**
   * 잡기 단계에 따라 두 파이터의 좌표와 회전을 연결한다.
   * @name attach
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {Object} other - 상대 파이터의 현재 상태
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function attach(combatant, other) {
    if (!other.grabbed) return;
    const activeMove = combatant.move;
    if (activeMove?.ollyHold) {
      /**
       * 구속 동작의 양 끝을 부드럽게 보간한다.
       * @name smoothCapture
       * @memberof engine
       * @static
       * @function
       * @param {number} t - 동작 시각 또는 정규화한 진행률
       * @returns {number} 계산한 수치
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      const smooth = (t) => {
        const u = limit(t, 0, 1);
        return u * u * (3 - 2 * u);
      };
      const t = Math.max(0, activeMove.elapsed - activeMove.wind);
      if (activeMove.ollyHold === 'mount') {
        const settle = smooth(t / 0.48),
          advance = smooth((t - 0.1) / 0.53);
        const landing = limit(activeMove.gripX + combatant.dir * 22, 55, 585);
        other.x = activeMove.gripX + (landing - activeMove.gripX) * settle;
        other.y = activeMove.gripY * (1 - settle) + 7 * Math.sin(settle * Math.PI);
        combatant.x = activeMove.startX + (landing + combatant.dir * 5 - activeMove.startX) * advance;
      } else {
        const u = limit(t / throwLength, 0, 1),
          pivot = smooth((u - 0.13) / 0.59);
        const start = limit(activeMove.startX, 59, 581);
        combatant.x = activeMove.startX + (start - activeMove.startX) * smooth(u / 0.24);
        other.x =
          activeMove.gripX +
          (start + combatant.dir * (23 - 53 * pivot) - activeMove.gripX) * smooth(u / 0.2);
        other.y = activeMove.gripY * (1 - smooth(u / 0.22)) + 44 * Math.sin(Math.PI * pivot);
      }
      other.dir = -combatant.dir;
      return;
    }
    if (activeMove?.sequence || activeMove?.kwonLift) {
      /**
       * 들어 올리는 경로의 진행률을 보정한다.
       * @name smoothLift
       * @memberof engine
       * @static
       * @function
       * @param {number} valueToClamp - 보간하거나 제한할 수치
       * @returns {number} 계산한 수치
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      const t = Math.max(0, activeMove.elapsed - activeMove.wind),
        smooth = (valueToClamp) => {
          const u = limit(valueToClamp, 0, 1);
          return u * u * (3 - 2 * u);
        };
      const lift = activeMove.kwonLift,
        u = t / 1.05,
        blend = smooth(t / 0.14),
        beat = boxingPose(activeMove);
      const bob = lift ? 0 : Math.sin(beat.phase * Math.PI) * (beat.beat % 3 === 2 ? 4 : 2);
      const offset = (lift ? 28 : 43) + bob;
      combatant.x = limit(
        combatant.x,
        combatant.dir < 0 ? 23 + offset * blend : 23,
        combatant.dir > 0 ? 617 - offset * blend : 617,
      );
      const x = combatant.x + combatant.dir * offset;
      other.x = limit(activeMove.gripX + (x - activeMove.gripX) * blend, 23, 617);
      other.y = lift
        ? activeMove.gripY * (1 - blend) + 50 * smooth(u / 0.52) * (1 - smooth((u - 0.56) / 0.22))
        : activeMove.gripY + (26 + bob - activeMove.gripY) * smooth(t / 0.22);
      other.dir = -combatant.dir;
      return;
    }
    if (activeMove?.slam) {
      const phase = limit((activeMove.elapsed - activeMove.wind) / 1.12, 0, 1);
      if (activeMove.impacted && phase >= 0.96) {
        other.grabbed = other.headPivot = false;
        other.y = 0;
        other.tilt = -1.52;
        other.fall = {
          kind: 2,
          phase: 'down',
          time: 0,
          vx: combatant.dir * 55,
        };
        return;
      }
      const [gx, gy] = window.kimSlamGrip(Math.min(23, Math.floor(phase * 24)) / 23);
      combatant.x = limit(
        combatant.x,
        combatant.dir < 0 ? 23 + gx : 23,
        combatant.dir > 0 ? 617 - gx : 617,
      );
      other.x = combatant.x + gx * combatant.dir;
      other.y = combatant.y - gy - 72;
      other.dir = -combatant.dir;
      const u = limit((phase - 0.18) / 0.45, 0, 1);
      other.tilt = -Math.PI * u * u * (3 - 2 * u) + 1.62 * limit((phase - 0.8) / 0.16, 0, 1);
      return;
    }
    let offset = 27,
      height = 0;
    if (activeMove?.follow) {
      const t = Math.min(1, activeMove.elapsed / activeMove.wind);
      if (activeMove.slot === 2) {
        offset = 26 - 55 * t;
        height = 55 * Math.sin(Math.PI * t);
      }
      if (activeMove.slot === 3) {
        offset = 22 - 12 * Math.sin(Math.PI * t);
        height = 77 * Math.min(1, t / 0.5, (1 - t) / 0.17);
      }
      if (activeMove.slot === 1) {
        offset += 8 * t;
        height = 9 * Math.sin(Math.PI * t);
      }
    }
    const progress = activeMove?.follow ? limit(activeMove.elapsed / activeMove.wind, 0, 1) : 0;
    other.tilt = activeMove?.follow ? [0, -1.15, 1.45, -1.3][activeMove.slot] * progress : 0;
    other.x = limit(combatant.x + combatant.dir * offset, 23, 617);
    other.y = combatant.y + height;
    other.dir = -combatant.dir;
  }
  /**
   * 한 프레임의 경기 규칙과 라운드 종료 및 승패를 처리한다.
   * @name tick
   * @memberof engine
   * @static
   * @function
   * @param {number} deltaSeconds - 직전 갱신 이후 경과한 초
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function tick(deltaSeconds) {
    if (end > 0) {
      for (const f of fighters) if (f.hp <= 0) f.koAge = (f.koAge || 0) + deltaSeconds;
      end -= deltaSeconds;
      if (end <= 0) {
        if (wins[won] >= 2) {
          scene = 'result';
          if (netRole === 'host') sendFrame(true);
          window.finishFight?.(won === 0);
        } else {
          round++;
          resetRound(
            fighters.map(
              /**
               * 다음 라운드에서도 유지할 파이터 번호를 얻는다.
               * @name readFighterId
               * @memberof engine
               * @static
               * @function
               * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
               * @returns {number} 계산한 수치
               * @throws {Error} 직접 발생시키는 예외는 없다.
               */
              (combatant) => combatant.id,
            ),
          );
        }
      }
      return;
    }
    if (intro > 0) {
      intro -= deltaSeconds;
      hud(intro > 0.42 ? 'ROUND ' + round : 'FIGHT!');
      return;
    }
    if (freeze > 0) {
      freeze -= deltaSeconds;
      for (const f of fighters) f.awake = Math.max(0, f.awake - deltaSeconds);
      return;
    }
    const [p, c] = fighters;
    for (const f of fighters) f.power = Math.max(0, f.power - deltaSeconds);
    if (
      fighters.some(
        /**
         * 부활 대기 중인 선수가 있는지 검사한다.
         * @name isReviving
         * @memberof engine
         * @static
         * @function
         * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
         * @returns {boolean} 조건의 충족 여부
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (combatant) => combatant.revive > 0,
      )
    ) {
      for (const f of fighters)
        if (f.revive > 0) {
          f.revive = Math.max(0, f.revive - deltaSeconds);
          if (f.revive === 0) {
            f.hp = hpAt(10);
            f.tilt = 0;
          }
        }
      hud();
      return;
    }
    /**
     * 입력 대기열을 소비하고 보류된 명령을 돌려준다.
     * @name playerStep
     * @memberof engine
     * @static
     * @function
     * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
     * @param {Object} other - 상대 파이터의 현재 상태
     * @param {Set.<string>} held - 현재 눌린 키 코드 집합
     * @param {number} mirror - 시점에 따른 좌우 부호
     * @param {(Object|null)} queued - 처리 대기 입력과 남은 시간
     * @returns {(Object|null)} 처리 결과 또는 대상 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function playerStep(combatant, other, held, mirror, queued) {
      if (queued) {
        queued.life -= deltaSeconds;
        if (attack(combatant, queued.slot, queued.throwing) || queued.life <= 0) queued = null;
      }
      stepFighter(
        combatant,
        other,
        deltaSeconds,
        mirror * (Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft'))),
        guardHeld(held),
        held.has('ArrowDown'),
      );
      return queued;
    }
    /**
     * 무의식이 발동하면 직접 조작을 자동 조작으로 대체한다.
     * @name controlled
     * @memberof engine
     * @static
     * @function
     * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
     * @param {Object} other - 상대 파이터의 현재 상태
     * @returns {boolean} 조건의 충족 여부
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function controlled(combatant, other) {
      if (combatant.awake <= 0) return false;
      combatant.awake = Math.max(0, combatant.awake - deltaSeconds);
      instinct(combatant, other, deltaSeconds);
      return true;
    }
    if (controlled(p, c)) buffer = null;
    else buffer = playerStep(p, c, keys, 1, buffer);
    if (controlled(c, p)) remoteBuffer = null;
    else if (netRole === 'host') remoteBuffer = playerStep(c, p, remoteKeys, -1, remoteBuffer);
    else if (practice) stepDummy(c, p, deltaSeconds);
    else cpu(c, p, deltaSeconds);
    attach(p, c);
    attach(c, p);
    const delta = c.x - p.x,
      gap = Math.abs(delta);
    if (
      !fighters.some(
        /**
         * 돌진 중인 선수의 교차 이동을 허용할지 판단한다.
         * @name canCrossDuringRush
         * @memberof engine
         * @static
         * @function
         * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
         * @returns {boolean} 조건의 충족 여부
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (combatant) => combatant.move?.rush && combatant.move.elapsed <= combatant.move.runEnd,
      ) &&
      !p.fall &&
      !c.fall &&
      !p.grabbed &&
      !c.grabbed &&
      gap < 29 &&
      Math.abs(p.y - c.y) < 55
    ) {
      const push = (29 - gap) * 0.5 * Math.sign(delta || p.dir);
      p.x -= push;
      c.x += push;
    }
    for (const f of fighters) f.x = limit(f.x, 23, 617);
    if (p.revive > 0 || c.revive > 0) {
      hud();
      return;
    }
    if (practice) {
      if (p.hp === 0) p.hp = practiceHP;
      if (c.hp === 0) c.hp = c.maxHP;
      messageTime -= deltaSeconds;
      hud(messageTime > 0 ? message : '');
      return;
    }
    clock = Math.max(0, clock - deltaSeconds);
    messageTime -= deltaSeconds;
    if (!p.hp || !c.hp || clock === 0) {
      if (p.hp === c.hp) {
        clock = 10;
        message = '연장전';
        messageTime = 1.2;
      } else {
        for (const f of fighters) clearCapture(f, opponentOf(f));
        won = p.hp > c.hp ? 0 : 1;
        wins[won]++;
        end = 1.55;
        hud(clock === 0 ? 'TIME UP' : 'K.O.');
        return;
      }
    }
    hud(messageTime > 0 ? message : '');
  }
  const camera = {
    zoom: 1,
    center: 320,
    exchange: 0,
    round: 0,
    lastImpact: 0,
    impactAge: 1,
    strength: 0,
    direction: 0,
    air: 0,
  };
  /**
   * 카메라가 돌진 방향을 앞서 보도록 오프셋을 구한다.
   * @name dashLead
   * @memberof engine
   * @static
   * @function
   * @param {Object} fighter - 파이터 상태
   * @returns {number} 계산한 수치
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function dashLead(fighter) {
    if (fighter.dash > 0) return fighter.dashDir * 24;
    if (fighter.move?.style === 7 && fighter.move.slot === 0 && !fighter.move.air) return fighter.dir * 16;
    return 0;
  }
  /**
   * 충격 후 빠르게 상승하고 감쇠하는 확대 계수를 구한다.
   * @name impactPulse
   * @memberof engine
   * @static
   * @function
   * @param {number} deltaSeconds - 직전 갱신 이후 경과한 초
   * @returns {number} 계산한 수치
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function impactPulse(deltaSeconds) {
    camera.impactAge += deltaSeconds;
    for (const hit of accents) {
      if (!hit.impact || hit.serial <= camera.lastImpact) continue;
      camera.lastImpact = hit.serial;
      if (camera.impactAge < 0.32 && hit.impact <= camera.strength) continue;
      camera.impactAge = 0;
      camera.strength = hit.impact;
      camera.direction = hit.dir;
    }
    const t = camera.impactAge;
    // Snap into contact, then release smoothly as the opponent travels away.
    const duration = camera.strength >= 8 ? 0.46 : 0.34;
    if (t >= duration) return 0;
    const phase = limit((t - 0.065) / (duration - 0.065), 0, 1);
    return Math.sin((Math.min(1, t / 0.065) * Math.PI) / 2) * (1 - phase * phase * (3 - 2 * phase));
  }
  /**
   * 두 선수의 거리와 타격에 맞춰 카메라 중심과 확대율을 조절한다.
   * @name trackFight
   * @memberof engine
   * @static
   * @function
   * @param {CanvasRenderingContext2D} context2D - 게임 화면의 2D 컨텍스트
   * @param {number} deltaSeconds - 직전 갱신 이후 경과한 초
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function trackFight(context2D, deltaSeconds) {
    const [first, second] = fighters;
    const gap = Math.abs(first.x - second.x);
    const middle = (first.x + second.x) / 2;
    const near = limit((400 - gap) / 350, 0, 1);
    const proximity = near * near * (3 - 2 * near);
    const base = 1 + 0.49 * proximity;
    if (camera.round !== round) {
      camera.round = round;
      camera.zoom = base;
      camera.center = middle;
      camera.exchange = 0;
      camera.lastImpact = 0;
      camera.impactAge = 1;
      camera.air = 0;
    }
    // Hold through short combo gaps, then ease back to the distance framing.
    const exchanging =
      first.move || second.move || first.grabbed || second.grabbed || first.stun > 0 || second.stun > 0;
    camera.exchange = exchanging && gap < 136 ? 0.22 : Math.max(0, camera.exchange - deltaSeconds);
    const height = Math.max(0, first.y, second.y);
    const pulse = impactPulse(deltaSeconds);
    const lead = limit(dashLead(first) + dashLead(second), -28, 28);
    const desired = base + proximity * (camera.exchange > 0 ? 0.21 : 0) - Math.abs(lead) * 0.002;
    camera.air += (height - camera.air) * (1 - Math.exp(-9 * deltaSeconds));
    const target = Math.min(desired, Math.max(1, 1.7 - height * 0.006));
    const response = target < camera.zoom ? 10 : 6;
    camera.zoom += (target - camera.zoom) * (1 - Math.exp(-response * deltaSeconds));
    // Hard framing limits take precedence over smoothing during knockback.
    const ceiling = Math.max(1, Math.min(640 / (gap + 144), 300 / (height + 145)));
    camera.zoom = Math.min(camera.zoom, ceiling);
    const punch = proximity * pulse * camera.strength * 0.021;
    const zoom = Math.min(camera.zoom + punch, ceiling);
    const focus = middle + lead + camera.direction * pulse * camera.strength * 1.6;
    camera.center += (focus - camera.center) * (1 - Math.exp(-(lead ? 16 : 10) * deltaSeconds));
    const width = 640 / zoom;
    const slack = Math.max(0, (width - gap) / 2 - 72);
    camera.center = limit(camera.center, middle - slack, middle + slack);
    const left = limit(camera.center - width / 2, 0, 640 - width);
    const followY = (300 - 300 / zoom) * 0.79 - camera.air * 0.2;
    const top = limit(followY, 0, Math.max(0, ground - height - 120));
    context2D.translate(-Math.round(left * zoom), -Math.round(top * zoom));
    context2D.scale(zoom, zoom);
  }
  /**
   * 배경과 파이터 및 이펙트를 정해진 순서로 캔버스에 그린다.
   * @name render
   * @memberof engine
   * @static
   * @function
   * @param {number} deltaSeconds - 직전 갱신 이후 경과한 초
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
   */
  function render(deltaSeconds) {
    const context2D = document.getElementById('arena').getContext('2d');
    context2D.save();
    context2D.imageSmoothingEnabled = false;
    if (netRole === 'guest') {
      context2D.translate(640, 0);
      context2D.scale(-1, 1);
    }
    if (shake > 0.3) {
      context2D.translate(
        Math.round(Math.sin(age * 112) * shake),
        Math.round(Math.cos(age * 142) * shake * 0.55),
      );
      shake *= Math.exp(-14 * deltaSeconds);
    }
    trackFight(context2D, deltaSeconds);
    if (practice) drawDojo(context2D, age);
    else drawStage(context2D, age);
    const drawOrder = fighters[0].move?.ollyHold === 'mount' ? [fighters[1], fighters[0]] : fighters;
    for (const f of drawOrder) {
      context2D.fillStyle = 'rgba(4,8,18,.48)';
      context2D.beginPath();
      context2D.ellipse(Math.round(f.x), ground + 1, 19, 3, 0, 0, Math.PI * 2);
      context2D.fill();
      let pose = 'idle',
        phase = (age * 0.88 + f.anim * 0.28) % 1,
        slot = f.move?.slot || 0;
      const options = {
        stanceLift: limit((f.sinceAttack - stanceDelay) / stanceLift, 0, 1),
        reaction: f.reaction,
        empowered: f.power > 0,
        hook: f.move?.hook || 0,
        headPivot: f.headPivot,
        exitFrame: f.move?.exitFrame ?? 0,
        from: f.move?.from ?? -1,
        helmet: opponentOf(f).kali > 0,
        armed: f.kali > 0 || f.move?.armed,
        style: f.move?.style ?? f.id,
        awake: f.awake > 0,
        tilt: f.tilt,
      };
      options.runner = !!f.move?.runner;
      options.redAura = f.id === 6 && f.hp > 0 && f.hp <= 0.2 * f.maxHP;
      const captor = opponentOf(f).move;
      const slip = netRole === 'guest' && f.id === 1 ? boxerPose(f, performance.now()) : null;
      if (f.revive > 0) {
        const t = 1 - f.revive / 1.08;
        pose = t < 0.23 ? 'fallAir' : t < 0.6 ? 'land' : 'recover';
        phase = limit(t < 0.23 ? t / 0.23 : t < 0.6 ? (t - 0.23) / 0.3 : (t - 0.6) / 0.4, 0, 1);
        options.tilt = -1.5 * (t < 0.25 ? t / 0.25 : t < 0.6 ? 1 : 1 - phase);
        if (t >= 0.6) options.empowered = true;
      } else if (f.hp <= 0 && !f.grabbed) {
        const elapsed = f.koAge || 0;
        pose = elapsed < 0.24 ? 'fallAir' : 'land';
        phase = limit(elapsed < 0.24 ? elapsed / 0.24 : (elapsed - 0.24) / 0.28, 0, 1);
      } else if (f.grabbed && captor?.ollyHold) {
        pose = captor.ollyHold === 'throw' ? 'ollyVictim' : 'ollyDown';
        phase = limit((captor.elapsed - captor.wind) / (pose === 'ollyDown' ? 0.48 : throwLength), 0, 1);
      } else if (f.move?.style === 7 && !f.move.throwing) {
        const m = f.move,
          t = m.elapsed;
        if (m.slot === 0) {
          pose = m.air ? 'ollyDive' : 'ollyRush';
          phase = limit(t / m.total, 0, 1);
        }
        if (m.slot === 1) {
          const beat = t < 0.2 ? 0 : t < 0.38 ? 1 : 2,
            start = [0, 0.2, 0.38][beat],
            hit = clawMarks[beat],
            end = [0.2, 0.38, 0.67][beat];
          pose = 'ollyClaw';
          options.beat = beat;
          phase =
            t < hit
              ? 0.6 * limit((t - start) / (hit - start), 0, 1)
              : 0.6 + 0.4 * limit((t - hit) / (end - hit), 0, 1);
        }
        if (m.slot === 2 || m.slot === 3) {
          pose = m.slot === 2 ? 'ollyGrab' : 'ollyPush';
          phase =
            t < m.wind ? (0.6 * t) / m.wind : 0.6 + 0.4 * limit((t - m.wind) / (m.total - m.wind), 0, 1);
        }
        if (m.ollyHold === 'throw') {
          pose = 'ollyThrow';
          phase = limit((t - m.wind) / throwLength, 0, 1);
        }
        if (m.ollyHold === 'mount') {
          if (t < 0.68) {
            pose = 'ollyMount';
            phase = limit((t - m.wind) / (0.68 - m.wind), 0, 1);
          } else if (t > 3.65) {
            pose = 'ollyRise';
            phase = limit((t - 3.65) / (mountEnd - 3.65), 0, 1);
          } else {
            let beat = 0;
            while (beat < 10 && t > mountMarks[beat + 1] + 0.072) beat++;
            const start = beat ? mountMarks[beat] + 0.072 : 0.68,
              hit = mountMarks[beat + 1];
            pose = 'ollyPound';
            options.beat = beat;
            phase =
              t < hit
                ? 0.6 * limit((t - start) / (hit - start), 0, 1)
                : 0.6 + 0.4 * limit((t - hit) / (beat === 10 ? 0.19 : 0.072), 0, 1);
          }
        }
      } else if (f.id === 7 && f.dash > 0) {
        pose = 'ollyDash';
        phase = limit(1 - f.dash / 0.16, 0, 1);
      } else if (f.grabbed && (captor?.sequence || captor?.kwonLift)) {
        if (captor.kwonLift) {
          pose = 'kwonCaptive';
          phase = limit((captor.elapsed - captor.wind) / 1.05, 0, 1);
        } else {
          const b = boxingPose(captor);
          pose = 'kwonAirHit';
          phase = b.phase;
          options.beat = b.beat;
        }
      } else if (f.move?.style === 6 && !f.move.throwing && f.move.slot === 3) {
        const b = boxingPose(f.move);
        pose = 'kwonBox';
        phase = f.move.sequence ? b.phase : Math.min(1, f.move.elapsed / f.move.wind) * 0.65;
        options.beat = f.move.sequence ? b.beat : 0;
        if (!f.move.sequence && f.move.elapsed > f.move.wind)
          phase = 0.65 + 0.35 * limit((f.move.elapsed - f.move.wind) / (f.move.total - f.move.wind), 0, 1);
      } else if (f.move?.kwonLift) {
        pose = 'kwonLift';
        phase = limit((f.move.elapsed - f.move.wind) / 1.05, 0, 1);
      } else if (f.id === 6 && f.dash > 0) {
        pose = 'kwonDash';
        phase = limit(1 - f.dash / 0.16, 0, 1);
      } else if (f.move?.slam) {
        pose = 'kimSlam';
        phase = limit((f.move.elapsed - f.move.wind) / 1.12, 0, 1);
      } else if (f.fall) {
        pose = {
          air: 'fallAir',
          down: 'land',
          rise: 'recover',
        }[f.fall.phase];
        phase = limit(f.fall.time / (pose === 'recover' ? 0.24 : pose === 'land' ? 0.18 : 0.3), 0, 1);
      } else if (f.grabbed) pose = 'held';
      else if (f.charge) pose = 'charge';
      else if (slip !== null) {
        pose = slip < 1 ? 'weave' : 'idle';
        phase = slip < 1 ? slip : 0;
      } else if (f.weave > 0) {
        pose = 'weave';
        phase = 1 - f.weave / slipDuration;
      } else if (f.grip) pose = 'grip';
      else if (f.move?.follow && f.move.slot === 3) {
        const t = f.move.elapsed / f.move.wind;
        pose = t < 0.58 ? 'lift' : 'slam';
        phase = limit(t < 0.58 ? t / 0.58 : (t - 0.58) / 0.42, 0, 1);
      } else if (f.thrown > 0) {
        const t = limit(1 - f.thrown / 0.42, 0, 1);
        pose = t < 0.5 ? 'fallAir' : t < 0.7 ? 'land' : 'recover';
        phase = t < 0.5 ? t * 2 : t < 0.7 ? (t - 0.5) / 0.2 : (t - 0.7) / 0.3;
      } else if (f.stun > 0 || f.hp <= 0) {
        pose = 'hit';
        if (f.reaction) phase = limit(1 - f.stun / f.reactionDuration, 0, 1);
      } else if (f.move) {
        pose = 'attack';
        const m = f.move;
        phase = m.runner
          ? m.elapsed < m.wind
            ? (0.48 * m.elapsed) / m.wind
            : 0.48 + (0.52 * (m.elapsed - m.wind)) / (m.total - m.wind)
          : Math.min(0.999, m.elapsed / m.total);
      } else if (f.id === 5 && f.dash > 0) {
        pose = 'kimDash';
        phase = limit(1 - f.dash / 0.16, 0, 1);
      } else if (f.y > 0) pose = 'jump';
      else if (f.guard) pose = 'guard';
      else if (f.low) pose = 'crouch';
      else if (f.walk) {
        pose = 'walk';
        phase = (age * 2.6) % 1;
      }
      if (
        netRole === 'guest' &&
        pose === 'attack' &&
        f.id === 1 &&
        !f.move.throwing &&
        f.move.slot < 3 &&
        previousPose
      ) {
        const track = previousPose[f === fighters[1] ? 1 : 0];
        if (track.boxingTime != null && track.boxingSlot === slot && f.move !== windup?.move) {
          const passed = limit((performance.now() - poseTime) / 1000, 0, 0.13);
          // Advance only the drawing of a confirmed action between packets.
          phase = limit(
            Math.min(track.endMove + 0.08, track.boxingTime + passed * attackRate) / f.move.total,
            0,
            0.999,
          );
        }
      }
      if (pose === 'attack' && f.id === 4 && f.move.style === 4 && slot === 3) {
        const other = opponentOf(f);
        pose = f.kali > 0 ? 'drawPipes' : 'fitHelmet';
        phase =
          pose === 'drawPipes'
            ? limit((f.move.elapsed - f.move.wind) / 0.68, 0, 1)
            : limit(f.move.elapsed / f.move.wind, 0, 1);
        if (pose === 'fitHelmet' && f.move.elapsed > f.move.wind)
          phase = limit(1 - (f.move.elapsed - f.move.wind) / 0.25, 0, 1);
        options.reach = 4 * Math.round(limit((other.x - f.x) * f.dir - 4, 16, 48) / 4);
      }
      if (pose === 'ollyDash' || pose === 'ollyRush' || pose === 'ollyDive') {
        const drive = pose === 'ollyDash' ? f.dashDir || f.dir : f.dir;
        context2D.save();
        context2D.globalAlpha = 0.18;
        drawFighter(
          context2D,
          f.id,
          Math.round(f.x - 10 * drive),
          Math.round(ground - f.y - (pose === 'ollyDive' ? 5 : 0)),
          f.dir,
          pose,
          Math.max(0, phase - 0.12),
          slot,
          options,
        );
        context2D.restore();
      }
      if (
        f.move &&
        f.move.style !== 7 &&
        f.move.style !== 4 &&
        f.move.style !== 5 &&
        phase > 0.17 &&
        phase < 0.8
      ) {
        context2D.save();
        context2D.globalAlpha = 0.25;
        drawFighter(
          context2D,
          f.id,
          Math.round(f.x - 5 * f.dir),
          Math.round(ground - f.y),
          f.dir,
          pose,
          Math.max(0, phase - 0.12),
          slot,
          options,
        );
        context2D.restore();
      }
      drawFighter(
        context2D,
        f.id,
        Math.round(f.x),
        Math.round(ground - f.y),
        f.dir,
        pose,
        phase,
        slot,
        options,
      );
      if (f.move?.copied) {
        context2D.save();
        context2D.globalAlpha = 0.28;
        drawFighter(
          context2D,
          f.move.style,
          Math.round(f.x - 3 * f.dir),
          Math.round(ground - f.y),
          f.dir,
          pose,
          phase,
          slot,
          options,
        );
        context2D.restore();
      }
    }
    for (const e of effects) {
      context2D.fillStyle = e.color;
      context2D.fillRect(Math.round(e.x), Math.round(e.y), e.life > 0.12 ? 4 : 2, 2);
      e.x += e.dx * deltaSeconds;
      e.y += e.dy * deltaSeconds;
      e.dy += 190 * deltaSeconds;
      e.life -= deltaSeconds;
    }
    for (const flash of accents) {
      paintImpact(context2D, flash);
      flash.time += deltaSeconds;
    }
    accents = accents.filter(
      /**
       * 표시 시간이 남은 섬광만 유지한다.
       * @name isFlashVisible
       * @memberof engine
       * @static
       * @function
       * @param {Object} flash - 화면에 남은 타격 섬광
       * @returns {boolean} 조건의 충족 여부
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (flash) => flash.time < (flash.duration || 0.2),
    );
    effects = effects.filter(
      /**
       * 수명이 끝나지 않은 입자만 유지한다.
       * @name isParticleAlive
       * @memberof engine
       * @static
       * @function
       * @param {Object} particle - 남은 수명을 검사할 입자
       * @returns {boolean} 조건의 충족 여부
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (particle) => particle.life > 0,
    );
    context2D.restore();
    const finalResult = end > 0 && wins[won] >= 2;
    if (scene === 'fight' && !netRole && !practice && (intro > 0 || finalResult)) {
      const caption = finalResult
        ? won === 0
          ? 'YOU WIN'
          : 'YOU LOSE'
        : intro > 1.25
          ? 'READY'
          : intro > 0.65
            ? 'GO...'
            : 'FIGHT!';
      const remaining = finalResult
        ? end
        : intro > 1.25
          ? intro - 1.25
          : intro > 0.65
            ? intro - 0.65
            : intro;
      context2D.save();
      context2D.translate(320, 125);
      context2D.textAlign = 'center';
      context2D.textBaseline = 'middle';
      context2D.font = '700 36px ArenaUI, sans-serif';
      context2D.lineJoin = 'round';
      context2D.lineWidth = 3;
      context2D.globalAlpha = Math.min(1, remaining * 18);
      context2D.strokeStyle = '#101525';
      context2D.strokeText(caption, 0, 2);
      context2D.fillStyle = caption === 'FIGHT!' ? '#ffb753' : '#fff2d3';
      context2D.fillText(caption, 0, 0);
      context2D.restore();
    }
  }
  /**
   * 타격 위치에 기술별 섬광과 잔상을 그린다.
   * @name paintImpact
   * @memberof engine
   * @static
   * @function
   * @param {CanvasRenderingContext2D} context2D - 게임 화면의 2D 컨텍스트
   * @param {Object} impact - 피격 위치와 색상 및 연출 정보
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
   */
  function paintImpact(context2D, impact) {
    const t = Math.min(1, impact.time / (impact.duration || 0.2)),
      radius = (impact.ultimate ? 45 : impact.heavy ? 25 : 17) * (0.48 + t);
    context2D.save();
    context2D.translate(Math.round(impact.x), Math.round(impact.y));
    context2D.scale(impact.dir, 1);
    context2D.globalAlpha = 1 - t;
    context2D.strokeStyle = impact.color;
    context2D.lineWidth = 2;
    if (impact.claw) {
      const directions = impact.claw === 3 ? [-1, 1] : [impact.claw === 2 ? -1 : 1];
      for (const direction of directions)
        for (let i = -1; i <= 1; i++) {
          const x = i * 4,
            reach = 12 + 12 * t;
          context2D.fillStyle = i ? '#dc3d57' : '#ff9095';
          context2D.beginPath();
          context2D.moveTo(x - reach, -direction * reach);
          context2D.lineTo(x + 4, -direction * 2);
          context2D.lineTo(x + reach, direction * reach);
          context2D.lineTo(x, direction * 3);
          context2D.fill();
        }
    }
    if (impact.surge) {
      const spread = 1 - (1 - t) ** 2;
      if (impact.ring) {
        for (let j = 0; j < 2; j++) {
          const r = 8 + spread * (j ? 62 : 87);
          context2D.strokeStyle = j ? '#f6d8ff' : '#9951ec';
          context2D.lineWidth = j ? 1 : 3;
          context2D.beginPath();
          context2D.ellipse(0, -j * 3, r, 3 + r * 0.12, 0, 0, 2 * Math.PI);
          context2D.stroke();
        }
      }
      for (let j = 0; j < 12; j++) {
        const angle = impact.ring ? Math.PI * (1 + (j + 0.5) / 12) : (2 * Math.PI * j) / 12;
        const dx = Math.cos(angle),
          dy = Math.sin(angle);
        const extent = (impact.ring ? 68 : 34) * (j % 2 ? 0.64 : 1),
          start = (0.1 + 0.74 * spread) * extent;
        const tip = (0.46 + 0.65 * spread) * extent;
        context2D.fillStyle = j % 3 ? '#b467ff' : '#f8dfff';
        context2D.beginPath();
        context2D.moveTo(dx * start - dy * 2, dy * start + dx * 2);
        context2D.lineTo(dx * tip, dy * tip);
        context2D.lineTo(dx * start + dy * 2, dy * start - dx * 2);
        context2D.fill();
      }
      context2D.strokeStyle = impact.color;
      if (impact.awakening) {
        context2D.restore();
        return;
      }
    }
    if (impact.ring) {
      context2D.beginPath();
      context2D.ellipse(0, 0, radius * 2, radius * 0.29, 0, 0, 2 * Math.PI);
      context2D.stroke();
    }
    if (impact.blocked || impact.style === 3) {
      context2D.beginPath();
      for (let i = 0; i <= 8; i++) {
        const angle = (i * Math.PI) / 4;
        const x = Math.round(Math.cos(angle) * radius * 0.7),
          y = Math.round(Math.sin(angle) * radius);
        if (i) context2D.lineTo(x, y);
        else context2D.moveTo(x, y);
      }
      context2D.stroke();
    }
    const count = impact.blocked ? 5 : impact.style === 2 ? 12 : 8;
    for (let i = 0; i < count; i++) {
      const a = ((i + 0.22) * 2 * Math.PI) / count,
        dx = Math.cos(a),
        dy = Math.sin(a);
      const len = radius * (i % 2 ? 0.68 : 1.1),
        near = radius * t * 0.65;
      context2D.fillStyle = i % 2 ? impact.color : '#fff4da';
      context2D.beginPath();
      context2D.moveTo(dx * near - dy * 2, dy * near + dx * 2);
      context2D.lineTo(Math.round(dx * len * (impact.style === 1 ? 1.7 : 1)), Math.round(dy * len));
      context2D.lineTo(dx * near + dy * 2, dy * near - dx * 2);
      context2D.fill();
    }
    context2D.restore();
  }
  /**
   * 실제 경과 시간을 계산하고 다음 화면 갱신을 예약한다.
   * @name frame
   * @memberof engine
   * @static
   * @function
   * @param {number} now - 프레임 기준 시각(밀리초)
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function frame(now) {
    const deltaSeconds = last ? Math.min(0.034, (now - last) / 1000) : 0;
    last = now;
    if (scene === 'fight' && !netRole && !practice && window.fightOptionsOpen) {
      raf = requestAnimationFrame(frame);
      return;
    }
    age += deltaSeconds;
    if (scene === 'fight' && netRole !== 'guest' && (netRole || !window.fightOptionsOpen))
      tick(deltaSeconds);
    if (scene === 'fight' && netRole === 'host' && (now - lastSent >= 30 || lastHit !== sentImpact)) {
      sentImpact = lastHit;
      sendFrame(false);
      lastSent = now;
    }
    if (scene === 'fight' && netRole === 'guest' && previousPose) {
      const alpha = limit((now - poseTime) / poseInterval, 0, 1);
      for (let i = 0; i < 2; i++) {
        const track = previousPose[i];
        fighters[i].x = track.x + (track.toX - track.x) * alpha;
        fighters[i].y = track.y + (track.toY - track.y) * alpha;
        if (track.startMove != null)
          fighters[i].move.elapsed = track.startMove + (track.endMove - track.startMove) * alpha;
      }
    }
    if (scene === 'off') return;
    guardStatus();
    if (netRole === 'guest') drawGuestFrame(now, deltaSeconds);
    else render(deltaSeconds);
    if (scene === 'demo' || scene === 'fight') raf = requestAnimationFrame(frame);
  }
  // Only render state travels to the guest. Hits, round transitions and victory
  // are decided by the host's normal combat rules.
  /**
   * 방장의 전투 스냅샷과 입력 확인 순번을 전송한다.
   * @name sendFrame
   * @memberof engine
   * @static
   * @function
   * @param {boolean} finished - 경기 종료 여부
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function sendFrame(finished) {
    const state = fighters.map(
      /**
       * 파이터에서 상대 화면에 필요한 상태만 복사한다.
       * @name serializeFighter
       * @memberof engine
       * @static
       * @function
       * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
       * @returns {Object} 결과 데이터
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (combatant) => ({
        repeatWait: combatant.repeatWait,
        chain: combatant.chain,
        copy: combatant.copy,
        blockStun: combatant.blockStun,
        painDefense: combatant.painDefense,
        dashDir: combatant.dashDir,
        maxHP: combatant.maxHP,
        sinceAttack: combatant.sinceAttack,
        reaction: combatant.reaction,
        reactionDuration: combatant.reactionDuration,
        dash: combatant.dash,
        power: combatant.power,
        revive: combatant.revive,
        headPivot: combatant.headPivot,
        kali: combatant.kali,
        tilt: combatant.tilt,
        fall: combatant.fall
          ? {
              phase: combatant.fall.phase,
              time: combatant.fall.time,
            }
          : null,
        meter: combatant.meter,
        awake: combatant.awake,
        charge: combatant.charge,
        weave: combatant.weave,
        weaveWait: combatant.weaveWait,
        weaveSeq: combatant.weaveSeq,
        boost: combatant.boost,
        grip: combatant.grip,
        grabbed: combatant.grabbed,
        id: combatant.id,
        x: Math.round(combatant.x * 10) / 10,
        y: Math.round(combatant.y * 10) / 10,
        dir: combatant.dir,
        hp: combatant.hp,
        stun: Math.max(0, combatant.stun),
        koAge: combatant.koAge || 0,
        thrown: Math.max(0, combatant.thrown),
        guard: combatant.guard,
        low: combatant.low,
        walk: combatant.walk,
        anim: combatant.anim,
        move: combatant.move
          ? {
              sourceSeq: combatant.move.sourceSeq,
              confirmed: combatant.move.confirmed,
              runner: combatant.move.runner,
              ollyHold: combatant.move.ollyHold,
              air: combatant.move.air,
              throwing: combatant.move.throwing,
              sequence: combatant.move.sequence,
              kwonLift: combatant.move.kwonLift,
              slam: combatant.move.slam,
              hook: combatant.move.hook,
              exitFrame: combatant.move.exitFrame,
              from: combatant.move.from,
              armed: combatant.move.armed,
              wind: combatant.move.wind,
              follow: combatant.move.follow,
              slot: combatant.move.slot,
              style: combatant.move.style,
              total: combatant.move.total,
              elapsed: combatant.move.elapsed,
              copied: combatant.move.copied,
            }
          : null,
      }),
    );
    /**
     * 송신할 타격 효과를 원본과 분리한다.
     * @name copyOutgoingAccent
     * @memberof engine
     * @static
     * @function
     * @param {Object} accent - 타격 효과
     * @returns {Object} 결과 데이터
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    const copyOutgoingAccent = (accent) => ({
      ...accent,
    });
    /**
     * 두 선수 모두 살아 있고 부활 연출 중이 아닌지 확인한다.
     * @name isAliveAndReady
     * @memberof engine
     * @static
     * @function
     * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
     * @returns {boolean} 조건의 충족 여부
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    const isAliveAndReady = (combatant) => combatant.hp > 0 && combatant.revive <= 0;
    window.sendNet?.('frame', {
      seq: ++frameSeq,
      ackInput: inputSeq,
      canWalk: intro <= 0 && end <= 0 && freeze <= 0 && fighters.every(isAliveAndReady),
      state,
      round,
      clock: Math.ceil(clock),
      wins: [...wins],
      note: hudNote,
      shake,
      accents: accents.map(copyOutgoingAccent),
      finished,
      won,
    });
  }
  /**
   * 늦은 패킷을 제외하고 수신한 자세를 보간 대상으로 등록한다.
   * @name receiveNetFrame
   * @memberof engine
   * @static
   * @function
   * @param {Object} data - 전달받은 상태 또는 API 요청 데이터
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.receiveNetFrame = (data) => {
    if (
      netRole !== 'guest' ||
      scene !== 'fight' ||
      !data ||
      data.seq <= frameSeq ||
      data.state?.length !== 2
    )
      return;
    if (
      !data.state.every(
        /**
         * 수신한 파이터 번호와 좌표가 유효한지 확인한다.
         * @name isValidFighterPose
         * @memberof engine
         * @static
         * @function
         * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
         * @returns {boolean} 조건의 충족 여부
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (combatant) =>
          Number.isInteger(combatant.id) &&
          combatant.id >= 0 &&
          combatant.id < styles.length &&
          Number.isFinite(combatant.x) &&
          Number.isFinite(combatant.y),
      )
    )
      return;
    frameSeq = data.seq;
    const sameRound = round === data.round && previousPose !== null;
    if (!sameRound || data.finished) {
      slipCue = null;
      windup = null;
      predictedWalk = null;
    }
    canPredict = !!data.canWalk && !data.finished;
    confirmedInput = data.ackInput ?? 0;
    const arrival = performance.now();
    if (data.state[1].id === 1) {
      const cue = windup || slipCue;
      if (cue && !cue.measured && confirmedInput >= cue.seq) {
        cue.measured = true;
        const sample = limit(arrival - cue.start, 16, 850);
        boxingDelay = boxingDelay ? 0.6 * boxingDelay + 0.4 * sample : sample;
      }
    }
    if (poseTime && sameRound)
      poseInterval = 0.55 * poseInterval + 0.45 * limit(arrival - poseTime, 16, 160);
    previousPose = data.state.map(
      /**
       * 이전 화면과 새 목표 위치 사이의 보간 기준을 만든다.
       * @name createInterpolation
       * @memberof engine
       * @static
       * @function
       * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
       * @param {number} i - 처리 중인 항목의 순서
       * @returns {Object} 결과 데이터
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (combatant, i) => {
        const prior = fighters[i],
          activeMove = combatant.move,
          lastMove = prior.move;
        const continues =
          sameRound &&
          activeMove &&
          lastMove &&
          activeMove.style === lastMove.style &&
          activeMove.slot === lastMove.slot &&
          activeMove.elapsed >= lastMove.elapsed;
        const old = previousPose?.[i];
        const elapsed = limit((arrival - poseTime) / 1000, 0, 0.13);
        const slipAge =
          combatant.id === 1 && combatant.weave > 0
            ? Math.max(
                slipDuration - combatant.weave,
                sameRound && prior.weave > 0 && prior.weaveSeq === combatant.weaveSeq
                  ? (old.slipAge || 0) + elapsed
                  : 0,
              )
            : 0;
        const boxingTime =
          combatant.id === 1 && activeMove && !activeMove.throwing && activeMove.slot < 3
            ? Math.max(
                activeMove.elapsed,
                continues && lastMove.sourceSeq === activeMove.sourceSeq && old.boxingTime != null
                  ? Math.min(old.boxingTime + elapsed * attackRate, activeMove.elapsed + 0.08)
                  : 0,
              )
            : null;
        return {
          slipAge,
          boxingTime,
          boxingSlot: activeMove?.slot,
          x: sameRound ? prior.x : combatant.x,
          y: sameRound ? prior.y : combatant.y,
          toX: combatant.x,
          toY: combatant.y,
          startMove: continues ? lastMove.elapsed : null,
          endMove: activeMove?.elapsed,
        };
      },
    );
    poseTime = arrival;
    fighters = data.state.map(
      /**
       * 수신한 상태를 클라이언트의 파이터 객체로 복원한다.
       * @name restoreFighter
       * @memberof engine
       * @static
       * @function
       * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
       * @param {number} i - 처리 중인 항목의 순서
       * @returns {Object} 결과 데이터
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (combatant, i) => ({
        ...combatant,
        x: previousPose[i].x,
        y: previousPose[i].y,
        move: combatant.move
          ? {
              ...combatant.move,
              elapsed: previousPose[i].startMove ?? combatant.move.elapsed,
            }
          : null,
      }),
    );
    round = data.round;
    clock = data.clock;
    wins = data.wins;
    shake = data.shake;
    accents = (data.accents || []).map(
      /**
       * 수신한 타격 효과를 화면 갱신용으로 복제한다.
       * @name copyReceivedAccent
       * @memberof engine
       * @static
       * @function
       * @param {Object} accent - 수신한 효과
       * @returns {Object} 결과 데이터
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (accent) => ({
        ...accent,
      }),
    );
    for (const a of accents) {
      if (a.serial <= lastPlayed) continue;
      lastPlayed = a.serial;
      spark(a.x, a.y, a.blocked, a.heavy);
      sound(a.blocked ? 'guard' : 'hit', a.heavy);
    }
    hud(data.note);
    if (data.finished) {
      scene = 'result';
      window.finishFight?.(data.won === 1);
    }
  };
  /**
   * 키를 누르면 즉시 동작을 시도하고 대기 가능한 명령을 반환한다.
   * @name press
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {string} code - 입력 키 또는 방을 식별하는 코드
   * @param {Set.<string>} held - 현재 눌린 키 코드 집합
   * @returns {(Object|null)} 처리 결과 또는 대상 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function press(combatant, code, held) {
    if (
      intro > 0 ||
      end > 0 ||
      fighters.some(
        /**
         * 부활로 인해 입력을 막아야 하는지 검사한다.
         * @name blocksInputDuringRevival
         * @memberof engine
         * @static
         * @function
         * @param {Object} player - 검사할 파이터
         * @returns {boolean} 조건의 충족 여부
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (player) => player.revive > 0,
      ) ||
      combatant.awake > 0 ||
      combatant.grabbed
    )
      return null;
    if (guardKeys.includes(code)) {
      combatant.guard = updateGuard(combatant, true, 0);
      if (combatant.guard) combatant.low = false;
      return null;
    }
    if (code === 'ArrowLeft' || code === 'ArrowRight') {
      const direction =
        (code === 'ArrowRight' ? 1 : -1) * (combatant === fighters[1] && netRole === 'host' ? -1 : 1);
      if (combatant.lastTap?.code === code && age - combatant.lastTap.time <= 0.24) {
        evade(combatant, direction);
        combatant.lastTap = null;
      } else
        combatant.lastTap = {
          code,
          time: age,
        };
    }
    if (code === 'Space') evade(combatant);
    if (
      code === 'ArrowUp' &&
      !busy(combatant) &&
      !combatant.grip &&
      !combatant.charge &&
      combatant.y === 0 &&
      combatant.stun <= 0 &&
      combatant.blockStun <= 0 &&
      !combatant.move &&
      combatant.thrown <= 0
    )
      combatant.vy = 287;
    const slot = controls.indexOf(code);
    if (slot < 0 || (combatant.id === 3 && slot > 0 && !held.has('KeyQ'))) return null;
    const throwing = combatant.id !== 3 && slot === 0 && guardHeld(held);
    if (
      combatant.id === 5 &&
      combatant.move?.slot === 0 &&
      !combatant.move.throwing &&
      !throwing &&
      slot < 3
    ) {
      const m = combatant.move,
        queue = (m.pending ??= []);
      if (
        queue.every(
          /**
           * 연계 대기열이 모두 같은 버튼인지 판정한다.
           * @name isHookSlot
           * @memberof engine
           * @static
           * @function
           * @param {number} s - 대기 중인 기술 슬롯
           * @returns {boolean} 조건의 충족 여부
           * @throws {Error} 직접 발생시키는 예외는 없다.
           */
          (s) => s === 0,
        ) &&
        queue.length < 3 - m.hook &&
        (slot !== 0 || m.hook + queue.length < 2)
      )
        queue.push(slot);
      return null;
    }
    if (slot < 3 && !throwing && systema(combatant, combatant.move)) {
      const m = combatant.move;
      const pending = (m.pending ??= []);
      const strikesUsed = combatant.chain + (m.confirmed ? 0 : 1);
      if ((pending.at(-1) ?? m.slot) !== slot && strikesUsed + pending.length < 3) pending.push(slot);
      return null;
    }
    if (attack(combatant, slot, throwing)) return null;
    if (
      combatant.id === 4 &&
      slot < 3 &&
      combatant.move &&
      combatant.move.slot < 3 &&
      combatant.move.slot !== slot &&
      combatant.chain < 3 &&
      !throwing
    )
      return {
        slot,
        life: 0.16,
        throwing: false,
      };
    return slot < 3 &&
      combatant.id !== 3 &&
      !combatant.grabbed &&
      (!combatant.move || combatant.move.confirmed)
      ? {
          slot,
          life: 0.09,
          throwing,
        }
      : null;
  }
  /**
   * 누른 키를 놓았을 때 차지 기술을 발동한다.
   * @name release
   * @memberof engine
   * @static
   * @function
   * @param {Object} combatant - 동작을 처리할 파이터의 현재 상태
   * @param {string} code - 입력 키 또는 방을 식별하는 코드
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function release(combatant, code) {
    if (code === 'KeyD' && combatant.charge) attack(combatant, 3, false, true);
    if (code === 'KeyQ' && combatant.id === 3) {
      releaseGrip(combatant);
      if (combatant.move?.slot === 0) combatant.move = null;
    }
  }
  /**
   * 방장이 새 입력 순번과 키 집합을 반영한다.
   * @name receiveNetInput
   * @memberof engine
   * @static
   * @function
   * @param {Object} data - 전달받은 상태 또는 API 요청 데이터
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.receiveNetInput = (data) => {
    if (
      netRole !== 'host' ||
      scene !== 'fight' ||
      !data ||
      !Number.isSafeInteger(data.seq) ||
      data.seq <= inputSeq ||
      !Array.isArray(data.held)
    )
      return;
    inputSeq = data.seq;
    lastSent = -Infinity;
    for (const code of remoteKeys) if (!data.held.includes(code)) release(fighters[1], code);
    remoteKeys.clear();
    for (const code of data.held) if (playableKeys.has(code)) remoteKeys.add(code);
    if (remoteKeys.has(data.pressed)) {
      const action = press(fighters[1], data.pressed, remoteKeys);
      if (action) remoteBuffer = action;
    }
  };
  /**
   * 참가자의 누른 키 목록과 새 입력을 방장에게 전송한다.
   * @name sendInput
   * @memberof engine
   * @static
   * @function
   * @param {(string|null|undefined)} pressed - 새로 누른 키 코드
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function sendInput(pressed) {
    window.sendNet?.('input', {
      seq: ++inputSeq,
      held: [...keys],
      pressed,
    });
  }
  window.addEventListener(
    'keydown',
    /**
     * 중복 키 입력을 무시하고 로컬 또는 원격 전투에 전달한다.
     * @name handleKeyDown
     * @memberof engine
     * @static
     * @function
     * @param {Event} event - 브라우저에서 전달한 이벤트
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (event) => {
      const code = inputCode(event);
      if (scene !== 'fight' || window.fightOptionsOpen || !playableKeys.has(code)) return;
      event.preventDefault();
      if (keys.has(code)) return;
      keys.add(code);
      if (event.repeat) return;
      if (netRole === 'guest') {
        sendInput(code);
        previewAttack(code);
        return;
      }
      const action = press(fighters[0], code, keys);
      if (action) buffer = action;
    },
  );
  window.addEventListener(
    'keyup',
    /**
     * 키 해제를 반영하고 참가자의 입력 상태를 전송한다.
     * @name handleKeyUp
     * @memberof engine
     * @static
     * @function
     * @param {Event} event - 브라우저에서 전달한 이벤트
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (event) => {
      const code = inputCode(event);
      if (!keys.delete(code) || scene !== 'fight') return;
      if (netRole === 'guest') {
        sendInput('');
        if (code === 'KeyD') previewAttack(code, true);
      } else release(fighters[0], code);
    },
  );
  /**
   * 포커스를 잃었을 때 눌린 키를 해제한다.
   * @name clearHeld
   * @memberof engine
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function clearHeld() {
    slipCue = null;
    windup = null;
    if (scene === 'fight' && netRole !== 'guest') for (const code of keys) release(fighters[0], code);
    keys.clear();
    buffer = null;
    if (scene === 'fight' && netRole !== 'guest' && fighters[0]?.move) fighters[0].move.pending = [];
    if (scene === 'fight' && netRole !== 'guest') {
      fighters[0].guardGrace = 0;
      fighters[0].guard = false;
    }
    if (netRole === 'guest' && scene === 'fight') sendInput('');
  }
  window.clearFightInput = clearHeld;
  window.addEventListener('blur', clearHeld);
})();
