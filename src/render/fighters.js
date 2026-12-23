/**
 * 동작과 픽셀 스프라이트.
 * @namespace fighters
 */
// Draw at native sprite resolution so angled limbs retain crisp arcade pixel clusters.
/**
 * 파이터별 자세 데이터와 스프라이트 캐시를 구성한다.
 * @name initializeRenderer
 * @memberof fighters
 * @static
 * @function
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
 */
(function () {
  const sprites = new Map();
  const palettes = [
    ['#fff0df', '#e5aa92', '#995e65', '#fcf7e9', '#b9c5d4', '#718298', '#283545', '#425569', '#141e2c'],
    ['#ffe0be', '#d99d79', '#935963', '#3469a3', '#263e68', '#162640', '#24314e', '#43536c', '#101827'],
    ['#f4cb9b', '#cd8f68', '#87534f', '#caaebd', '#ad909e', '#896f80', '#a08a98', '#c1abb6', '#6c596b'],
    ['#f7d2b3', '#d79a7f', '#875968', '#704d85', '#513b69', '#322f4b', '#382f48', '#605269', '#211c30'],
    ['#fff0da', '#e8bc99', '#af8076', '#30303c', '#252433', '#151722', '#555463', '#767381', '#333542'],
    ['#f9dfc1', '#d9a181', '#955f59', '#30313c', '#262733', '#161923', '#282a34', '#474958', '#171a24'],
    ['#ffe2c9', '#c9937f', '#94645d', '#f3e8e1', '#cbb8bd', '#988990', '#292734', '#504858', '#161622'],
    ['#ffe6d0', '#d7a18d', '#a27075', '#79534c', '#513740', '#322832', '#33313d', '#5a5057', '#252331'],
  ];
  // Hip x/y, shoulder lean, guard-side and lead wrist offsets from the chest,
  // then the planted rear/lead ankles. Hands and ankles are solved independently.
  const kwonReady = [0, -45, 6, 1, -6, 24, -7, -21, -5, 23, -5];
  const kwonLoad = [-5, -40, -2, -21, 8, 17, -10, -23, -5, 20, -6];
  const kwonImpact = [8, -43, 13, 40, -7, 13, -12, -22, -10, 28, -5];
  const kwonCharge = [-1, -33, 16, -9, 7, 14, -2, -20, -5, 25, -5];
  const kwonDrive = [7, -37, 22, -16, 10, 13, -5, -32, -13, 27, -5];
  const kwonReach = [4, -37, 16, 29, 1, 36, -1, -23, -5, 28, -5];
  const kwonClamp = [3, -36, 13, 20, 2, 29, -1, -24, -5, 27, -5];
  const kwonPeak = [-1, -50, 0, 18, -23, 28, -19, -21, -5, 23, -5];
  const kwonSlam = [8, -27, 20, 23, 18, 33, 17, -26, -7, 29, -5];
  const kwonBoxKeys = [
    [
      [-1, -46, 4, 0, -8, 12, -11, -20, -5, 23, -5],
      [4, -45, 8, 1, -12, 45, -14, -20, -6, 25, -5],
    ],
    [
      [-3, -42, 0, -12, -1, 20, -9, -21, -5, 23, -5],
      [6, -43, 14, 40, -11, 12, -13, -21, -10, 26, -5],
    ],
    [
      [-4, -37, -2, -4, -7, 7, 9, -23, -5, 23, -5],
      [4, -39, 12, 1, -10, 31, -17, -20, -9, 26, -5],
    ],
    [kwonLoad, [11, -42, 17, 42, -10, 10, -13, -26, -12, 33, -5]],
  ];
  /**
   * 권지태의 동작과 연타 순서에 맞는 자세를 찾는다.
   * @name kwonMotion
   * @memberof fighters
   * @static
   * @function
   * @param {string} pose - 동작 식별자
   * @param {number} slot - Q·W·E·D 순서의 기술 인덱스
   * @param {number} t - 동작 시각 또는 정규화한 진행률
   * @param {number} beat - 연속 공격 중 타격 순서
   * @returns {(number[]|null)} 자세 채널 또는 미지원 동작
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function kwonMotion(pose, slot, t, beat) {
    /**
     * 권지태의 키프레임 사이를 보간한다.
     * @name sampleKwonPath
     * @memberof fighters
     * @static
     * @function
     * @param {...number[]} keys - 자세 키프레임
     * @returns {number[]} 계산한 좌표 또는 자세 채널
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    const path = (...keys) => samplePose(keys, t);
    if (pose === 'kwonLift')
      return path(
        [0, ...kwonReach],
        [0.15, ...kwonClamp],
        [0.55, ...kwonPeak],
        [0.63, ...kwonPeak],
        [0.78, ...kwonSlam],
        [0.87, ...kwonSlam],
        [1, ...kwonReady],
      );
    if (pose === 'kwonBox' || (pose === 'attack' && slot === 3)) {
      const [wind, hit] = kwonBoxKeys[beat === 9 ? 3 : beat % 3];
      return path(
        [0, ...kwonReady],
        [beat === 9 ? 0.45 : 0.24, ...wind],
        [0.65, ...hit],
        [0.74, ...hit],
        [1, ...kwonReady],
      );
    }
    if (pose === 'attack') {
      if (slot === 0)
        return path(
          [0, ...kwonReady],
          [0.23, ...kwonLoad],
          [0.34, ...kwonLoad],
          [0.43, ...kwonImpact],
          [0.52, ...kwonImpact],
          [1, ...kwonReady],
        );
      if (slot === 1)
        return path(
          [0, ...kwonReady],
          [0.23, ...kwonCharge],
          [0.33, ...kwonDrive],
          [0.6, ...kwonDrive],
          [0.78, ...kwonClamp],
          [1, ...kwonReady],
        );
      return path(
        [0, ...kwonReady],
        [0.18, ...kwonCharge],
        [0.37, ...kwonReach],
        [0.54, ...kwonReach],
        [1, ...kwonReady],
      );
    }
    if (pose === 'kwonDash') return path([0, ...kwonCharge], [0.38, ...kwonDrive], [1, ...kwonReady]);
    return null;
  }
  // Hip, torso lean, rear and lead wrist offsets, rear and lead ankles (facing right).
  const ollyGuard = [-3, -36, 17, -29, 11, -16, 22, -21, -4, 20, -4];
  const ollyCoil = [-6, -33, 13, -27, 8, -12, 22, -21, -4, 20, -4];
  const ollyDrive = [4, -34, 18, 27, 0, -16, 10, -28, -13, 26, -5];
  const ollyReach = [5, -34, 13, 26, 4, 31, 2, -22, -6, 21, -4];
  const ollyKneel = [0, -17, 11, 10, -3, 16, -2, -21, -4, 16, -3];
  const ollyBrace = [6, -15, 18, 19, 15, 23, 12, -21, -3, 18, -3];
  /**
   * 왕오춘의 돌진과 잡기 및 연타 자세를 구한다.
   * @name ollyMotion
   * @memberof fighters
   * @static
   * @function
   * @param {string} pose - 동작 식별자
   * @param {number} t - 동작 시각 또는 정규화한 진행률
   * @param {number} beat - 연속 공격 중 타격 순서
   * @returns {(number[]|null)} 자세 채널 또는 미지원 동작
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function ollyMotion(pose, t, beat) {
    /**
     * 왕오춘의 키프레임 사이를 보간한다.
     * @name sampleOllyPath
     * @memberof fighters
     * @static
     * @function
     * @param {...number[]} k - 자세 키프레임
     * @returns {number[]} 계산한 좌표 또는 자세 채널
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    const path = (...k) => samplePose(k, t);
    switch (pose) {
      case 'ollyDash':
      case 'ollyRush':
        return path(
          [0, ...ollyGuard],
          [0.14, ...ollyCoil],
          [0.25, 1, -34, 17, 5, 19, -19, 16, -25, -8, 22, -4],
          [0.38, ...ollyDrive],
          [0.73, 9, -30, 19, -10, 10, 32, 5, -30, -8, 21, -4],
          [1, ...ollyGuard],
        );
      case 'ollyDive':
        return path(
          [0, 0, -37, 5, -6, -8, 13, -11, -18, -16, 15, -23],
          [0.27, 2, -33, 15, -17, -15, 7, -15, -23, -24, 23, -14],
          [0.74, 6, -26, 23, -16, 4, 24, 17, -29, -21, 20, -9],
          [1, 4, -28, 16, -11, 7, 25, 9, -23, -4, 20, -4],
        );
      case 'ollyClaw': {
        const poses = [
          [
            [-5, -35, 9, -24, -8, -12, 20, -21, -4, 20, -4],
            [6, -34, 13, 27, 10, 8, -10, -22, -7, 21, -4],
          ],
          [
            [4, -35, 8, 17, 9, 12, 16, -20, -6, 20, -4],
            [1, -41, 0, 10, -2, 30, -17, -20, -4, 22, -5],
          ],
          [
            [-3, -39, -4, -16, -18, 20, -19, -23, -4, 20, -4],
            [8, -30, 16, 23, 14, 30, 11, -26, -9, 23, -4],
          ],
        ];
        const i = Math.max(0, Math.min(2, beat)),
          [wind, hit] = poses[i];
        return path(
          [0, ...(i ? poses[i - 1][1] : ollyGuard)],
          [0.23, ...wind],
          [0.6, ...hit],
          [0.72, ...hit],
          [1, ...(i === 2 ? ollyGuard : hit)],
        );
      }
      case 'ollyGrab':
        return path(
          [0, ...ollyGuard],
          [0.22, ...ollyCoil],
          [0.42, 0, -35, 15, 3, 16, 21, 7, -21, -5, 21, -4],
          [0.6, ...ollyReach],
          [0.73, ...ollyReach],
          [0.85, 1, -35, 14, -4, 16, 10, 15, -21, -4, 21, -4],
          [1, ...ollyGuard],
        );
      case 'ollyPush':
        return path(
          [0, ...ollyGuard],
          [0.26, -5, -33, 10, -8, 7, 3, 9, -22, -4, 18, -4],
          [0.46, 1, -35, 14, 8, 2, 12, 2, -22, -5, 20, -4],
          [0.6, ...ollyReach],
          [0.74, ...ollyReach],
          [0.89, 1, -34, 14, -9, 14, 6, 17, -21, -4, 21, -4],
          [1, ...ollyGuard],
        );
      case 'ollyThrow':
        return path(
          [0, ...ollyReach],
          [0.21, 3, -33, 8, 17, 4, 22, 2, -19, -5, 19, -4],
          [0.46, 0, -45, -9, -6, -18, 9, -20, -14, -4, 14, -9],
          [0.6, -4, -42, -15, -18, -14, -10, -17, -24, -4, 10, -8],
          [0.76, -8, -27, -17, -19, 13, -13, 12, -24, -5, 16, -4],
          [1, ...ollyGuard],
        );
      case 'ollyMount':
        return path(
          [0, ...ollyReach],
          [0.38, 6, -34, 13, 21, 12, 27, 9, -19, -14, 20, -12],
          [0.75, ...ollyBrace],
          [1, ...ollyKneel],
        );
      case 'ollyPound': {
        const rear = beat % 2 === 0,
          heavy = beat === 10;
        const wind = [
          -2,
          heavy ? -25 : -19,
          heavy ? 2 : 6,
          ...(rear ? [-6, -21, 18, 9] : [13, 8, 7, -21]),
          -22,
          -4,
          17,
          -3,
        ];
        const hit = [3, -14, 19, ...(rear ? [21, 15, 8, -5] : [7, -5, 23, 14]), -22, -3, 18, -3];
        return path(
          [0, ...ollyKneel],
          [heavy ? 0.38 : 0.21, ...wind],
          [0.6, ...hit],
          [0.74, ...hit],
          [1, ...ollyKneel],
        );
      }
      case 'ollyRise':
        return path(
          [0, ...ollyKneel],
          [0.38, 0, -23, 15, 20, 11, 14, -1, -19, -5, 19, -4],
          [1, ...ollyGuard],
        );
      default:
        return null;
    }
  }
  const ink = '#111523';
  // Two rigid segments and a fixed bend direction in local facing space.
  /**
   * 두 뼈의 길이와 굽힘 방향으로 관절과 말단 좌표를 구한다.
   * @name solveJoint
   * @memberof fighters
   * @static
   * @function
   * @param {number[]} root - 관절의 시작 좌표
   * @param {number[]} target - 도달하려는 좌표
   * @param {number} upper - 첫 뼈 길이
   * @param {number} lower - 둘째 뼈 길이
   * @param {number} side - 현재 참가자 쪽 번호
   * @returns {number[][]} 계산한 항목의 목록
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function solveJoint(root, target, upper, lower, side) {
    const dx = target[0] - root[0],
      dy = target[1] - root[1];
    const distance = Math.hypot(dx, dy);
    const ux = distance ? dx / distance : 1,
      uy = distance ? dy / distance : 0;
    const reach = Math.min(upper + lower - 0.35, Math.max(6, distance));
    const along = (upper * upper - lower * lower + reach * reach) / (2 * reach);
    const height = Math.sqrt(Math.max(0, upper * upper - along * along)) * side;
    return [
      [root[0] + ux * along - uy * height, root[1] + uy * along + ux * height],
      [root[0] + ux * reach, root[1] + uy * reach],
    ];
  }
  /**
   * 내려차기의 발목 위치와 기울기를 계산한다.
   * @name axeKick
   * @memberof fighters
   * @static
   * @function
   * @param {number} t - 동작 시각 또는 정규화한 진행률
   * @returns {number[]} 계산한 좌표 또는 자세 채널
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function axeKick(t) {
    // Lift, swing, fold, plant. Coordinates are ankle offsets from the hip.
    const keys = [
      [0, 16, 36, 0],
      [0.19, 14, 6, 0.3],
      [0.33, 9, -43, 0.91],
      [0.41, 15, -44, 1],
      [0.51, 38, -17, 0.87],
      [0.62, 39, 13, 0.58],
      [0.79, 22, 15, 0.22],
      [1, 16, 36, 0],
    ];
    const i = keys.findIndex(
      /**
       * 진행 시점 직후의 발차기 프레임을 찾는다.
       * @name findKickBoundary
       * @memberof fighters
       * @static
       * @function
       * @param {number[]} key - 시각과 자세 채널을 포함한 한 프레임
       * @param {number} index - 현재 항목의 인덱스
       * @returns {boolean} 조건의 충족 여부
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (key, index) => index > 0 && t <= key[0],
    );
    const a = keys[i - 1],
      b = keys[i];
    let u = (t - a[0]) / (b[0] - a[0]);
    u = u * u * (3 - 2 * u);
    return a.slice(1).map(
      /**
       * 발차기 채널 값을 선형 보간한다.
       * @name sampleKickChannel
       * @memberof fighters
       * @static
       * @function
       * @param {number} v - 보간하거나 제한할 수치
       * @param {number} j - 보간할 자세 채널 번호
       * @returns {number} 계산한 수치
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (v, j) => v + (b[j + 1] - v) * u,
    );
  }
  // Pose channels: hip shift, knee dip, shoulder turn, lead upper arm / forearm /
  // pipe angles, then rear upper arm / forearm / pipe angles (screen degrees).
  const jayGuard = [0, 0, 0, 54, -58, -62, 110, -60, -108];
  // Rear elbow hangs below the wrist. Both pipes return to the same guard after a swing.
  const pipeGuard = [0, 4, 3, 55, -28, -13, 130, -98, -142];
  const jayMoves = [
    // Bare hands: a long lead straight, folded elbow, and a rising rear hand.
    [
      [-2, 1, -3, 82, -79, -62, 107, -71, -108],
      [5, 0, 6, 4, -5, 0, 104, -89, -108],
      [4, 1, 5, 16, -9, 0, 110, -87, -108],
    ],
    [
      [-3, 3, -6, 103, -114, -90, 94, -55, -108],
      [4, 3, 8, -12, -132, -90, 68, -78, -108],
      [6, 4, 9, 11, -116, -90, 78, -70, -108],
    ],
    [
      [-3, 7, -4, 52, -75, -62, 111, 12, -108],
      [4, -2, 5, 78, -81, -62, -25, -48, -60],
      [5, -3, 7, 82, -86, -62, -41, -72, -76],
    ],
    // Armed: diagonal downstroke, rising backswing, then alternating cross.
    [
      [-4, 3, -7, -109, -72, -158, 93, -68, -108],
      [5, 2, 7, -9, 18, 12, 111, -90, -108],
      [7, 6, 10, 24, 43, 66, 100, -86, -108],
    ],
    [
      [-3, 7, -5, 56, -66, -75, 106, 31, 96],
      [4, 1, 7, 80, -84, -72, 0, -12, -19],
      [6, -2, 8, 87, -92, -69, -35, -52, -84],
    ],
    [
      [-3, 2, -7, -104, -78, -145, 103, 29, 79],
      [4, 3, 6, 5, 17, 18, 42, -15, 24],
      [6, 1, 9, 42, 55, 85, -18, -29, -50],
    ],
  ];
  /**
   * 홍재열의 장비와 기술에 맞는 자세를 계산한다.
   * @name jayMotion
   * @memberof fighters
   * @static
   * @function
   * @param {number} slot - Q·W·E·D 순서의 기술 인덱스
   * @param {boolean} armed - 장비 착용 상태
   * @param {number} t - 동작 시각 또는 정규화한 진행률
   * @returns {number[]} 계산한 좌표 또는 자세 채널
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function jayMotion(slot, armed, t) {
    const poses = jayMoves[slot + (armed ? 3 : 0)];
    const contact = [0.1 / 0.31, 0.12 / 0.34, 0.14 / 0.38][slot];
    const times = [0, contact * 0.45, contact, contact + 0.19, 0.84, 1];
    const guard = armed ? pipeGuard : jayGuard;
    const recovery = guard.map(
      /**
       * 공격 자세를 가드 자세 쪽으로 복원한다.
       * @name restoreGuard
       * @memberof fighters
       * @static
       * @function
       * @param {number} v - 보간하거나 제한할 수치
       * @param {number} i - 처리 중인 항목의 순서
       * @returns {number} 계산한 수치
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (v, i) => v * 0.72 + poses[2][i] * 0.28,
    );
    const frames = [guard, ...poses, recovery, guard];
    let i = 1;
    while (i < times.length - 1 && t > times[i]) i++;
    let u = (t - times[i - 1]) / (times[i] - times[i - 1]);
    u = u * u * (3 - 2 * u);
    return frames[i - 1].map(
      /**
       * 연속 동작의 채널 값을 보간한다.
       * @name sampleJayChannel
       * @memberof fighters
       * @static
       * @function
       * @param {number} v - 보간하거나 제한할 수치
       * @param {number} j - 보간할 자세 채널 번호
       * @returns {number} 계산한 수치
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (v, j) => v + (frames[i][j] - v) * u,
    );
  }
  // Each keyed position has zero velocity at the turnaround, including recovery.
  /**
   * 시간을 포함한 키프레임에서 자세 채널을 추출한다.
   * @name samplePose
   * @memberof fighters
   * @static
   * @function
   * @param {number[][]} keys - 시간과 자세 값으로 구성된 키프레임 목록
   * @param {number} t - 동작 시각 또는 정규화한 진행률
   * @returns {number[]} 계산한 좌표 또는 자세 채널
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function samplePose(keys, t) {
    const i = keys.findIndex(
      /**
       * 현재 시점의 오른쪽 경계 프레임인지 확인한다.
       * @name findPoseBoundary
       * @memberof fighters
       * @static
       * @function
       * @param {number[]} key - 시각과 자세 채널을 포함한 한 프레임
       * @param {number} n - 순서 또는 계산 기준값
       * @returns {boolean} 조건의 충족 여부
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (key, n) => n > 0 && t <= key[0],
    );
    const a = keys[i - 1],
      b = keys[i];
    let u = (t - a[0]) / (b[0] - a[0]);
    u = u * u * (3 - 2 * u);
    return a.slice(1).map(
      /**
       * 인접한 두 프레임의 같은 채널을 섞는다.
       * @name sampleChannel
       * @memberof fighters
       * @static
       * @function
       * @param {number} v - 보간하거나 제한할 수치
       * @param {number} j - 보간할 자세 채널 번호
       * @returns {number} 계산한 수치
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (v, j) => v + (b[j + 1] - v) * u,
    );
  }
  // Hip X/Y, torso lean, left upper/forearm angles and right upper/forearm angles.
  const kimGuard = [0, -40, 3, 60, -71, 112, -64];
  const hookKeys = [
    [
      [-3, -38, -4, 108, -43, 108, -75],
      [6, -39, 10, 3, -54, 91, -85],
      [9, -37, 12, -22, -92, 82, -78],
    ],
    [
      [1, -36, 8, 78, -81, 147, -24],
      [9, -38, 13, 86, -84, 13, -35],
      [11, -36, 15, 90, -78, -15, -62],
    ],
    [
      [-7, -31, -9, 148, -17, 115, -68],
      [10, -39, 16, -8, -36, 84, -82],
      [15, -35, 19, -32, -76, 76, -87],
    ],
  ];
  /**
   * 김기명의 훅 순서별 준비와 타격 자세를 계산한다.
   * @name hookMotion
   * @memberof fighters
   * @static
   * @function
   * @param {number} n - 순서 또는 계산 기준값
   * @param {number} t - 동작 시각 또는 정규화한 진행률
   * @returns {number[]} 계산한 좌표 또는 자세 채널
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function hookMotion(n, t) {
    const [coil, hit, finish] = hookKeys[n];
    return samplePose(
      [
        [0, ...kimGuard],
        [0.17, ...coil],
        [0.35, ...hit],
        [0.55, ...finish],
        [1, ...kimGuard],
      ],
      t,
    );
  }
  // Hip X/Y, torso lean, kicking ankle X/Y relative to hip, turn intensity.
  const spinKeys = [
    [0, 0, -40, 3, 18, 36, 0],
    [0.17, -4, -34, -4, -7, 15, 0.28],
    [0.3, -6, -32, -14, -27, -5, 0.8],
    [0.43, 4, -36, -17, 43, -9, 1],
    [0.59, 9, -37, -14, 37, -17, 0.82],
    [0.78, 4, -33, -4, 13, 4, 0.48],
    [1, 0, -40, 3, 18, 36, 0],
  ];
  // Hip X/Y, lean, hand-clasp center X/Y. Shared with the target animation.
  const slamKeys = [
    [0, 1, -39, 7, 30, -71],
    [0.21, 2, -33, 12, 31, -59],
    [0.48, -3, -43, -4, 19, -86],
    [0.62, -1, -45, 1, 22, -91],
    [0.77, 8, -29, 19, 49, -31],
    [0.84, 10, -26, 21, 49, -27],
    [1, 2, -33, 12, 40, -44],
  ];
  // Both fighters follow this pivot through the vault and the impact.
  const slamRoll = [
    [0, 0, 0],
    [0.24, 0, 0],
    [0.48, 0.72, -2],
    [0.62, 1.68, -3],
    [0.77, 2.73, 24],
    [0.83, 2.8, 20],
    [0.94, 1.15, 5],
    [1, 0, 0],
  ];
  /**
   * 잡기 연출에서 두 선수의 공통 회전 중심을 구한다.
   * @name kimSlamGrip
   * @memberof fighters
   * @static
   * @function
   * @param {number} t - 동작 시각 또는 정규화한 진행률
   * @returns {number[]} 계산한 좌표 또는 자세 채널
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.kimSlamGrip = (t) => {
    const [x, y] = samplePose(slamKeys, t).slice(3);
    return [x, y + samplePose(slamRoll, t)[1]];
  };
  // Ground-relative hip height, torso lean, then front/rear ankle and wrist targets.
  // Hands and heels can stay planted while the torso rolls over them.
  const stance = [-40, 0, 20, -4, -17, -4, 23, -62, 1, -62];
  const offBalance = [-30, -0.58, 29, -12, 1, -4, 16, -65, -30, -54];
  const tucked = [-20, -1.05, 25, -36, 9, -23, 3, -44, -34, -28];
  const contact = [-11, -1.26, 34, -18, 11, -32, -10, -20, -37, -5];
  const recoil = [-9, -1.38, 37, -24, 16, -26, -18, -14, -43, -5];
  const grounded = [-8, -1.48, 40, -5, 24, -6, -11, -13, -44, -5];
  const posted = [-15, -0.89, 37, -5, 16, -5, 1, -29, -31, -5];
  const kneeling = [-24, -0.1, 24, -5, -16, -7, 23, -29, -7, -13];
  const fallTracks = {
    fallAir: [
      [0, ...stance],
      [0.24, ...offBalance],
      [0.63, ...tucked],
      [1, ...contact],
    ],
    land: [
      [0, ...contact],
      [0.23, ...recoil],
      [0.62, ...grounded],
      [1, ...grounded],
    ],
    recover: [
      [0, ...grounded],
      [0.28, ...posted],
      [0.6, ...kneeling],
      [0.82, -34, 0.15, 22, -4, -17, -4, 22, -47, -1, -38],
      [1, ...stance],
    ],
  };
  /**
   * 포즈와 장비 및 강화 상태를 한 프레임의 픽셀 그림으로 합성한다.
   * @name sprite
   * @memberof fighters
   * @static
   * @function
   * @param {number} id - 파이터 명단의 0 기반 번호
   * @param {string} pose - 동작 식별자
   * @param {number} t - 동작 시각 또는 정규화한 진행률
   * @param {number} move - 기술 번호
   * @param {number} style - 적용할 기술 스타일 번호
   * @param {boolean} awake - 무의식 활성 여부
   * @param {boolean} armed - 장비 착용 상태
   * @param {boolean} helmet - 보호 장비 표시 여부
   * @param {number} from - 이전 동작 번호
   * @param {number} exitFrame - 연계를 시작한 이전 동작의 프레임
   * @param {number} reach - 동작이 뻗는 거리
   * @param {number} hook - 연속 훅의 순서
   * @param {boolean} empowered - 강화 연출 적용 여부
   * @param {(string|null|undefined)} reaction - 피격 반응 코드
   * @param {number} lift - 준비 자세 전환 비율
   * @param {number} beat - 연속 공격 중 타격 순서
   * @param {boolean} runner - 러너스 하이 강화 기술 여부
   * @returns {HTMLCanvasElement} 완성한 그림을 담은 캔버스
   * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
   */
  function sprite(
    id,
    pose,
    t,
    move,
    style,
    awake,
    armed,
    helmet,
    from,
    exitFrame,
    reach,
    hook,
    empowered,
    reaction,
    lift,
    beat,
    runner,
  ) {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = id === 6 ? 164 : armed ? 150 : 123;
    const c = canvas.getContext('2d');
    c.translate(66, id === 6 ? 120 : armed ? 129 : 102);
    const [light, skin, shadow, shirt, fold, dark, pants, denim, seam] = palettes[id];
    /**
     * 수평 주사선의 교차점 사이를 채워 픽셀 다각형을 만든다.
     * @name poly
     * @memberof fighters
     * @static
     * @function
     * @param {string} fillColor - 도형 채우기 색상
     * @param {number[][]} vertices - 다각형 꼭짓점 목록
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    const poly = (fillColor, vertices) => {
      // Scan-convert on whole pixels, avoiding antialiased seams between color clusters.
      const low = Math.floor(
          Math.min(
            ...vertices.map(
              /**
               * 주사선 시작점 계산용 세로 좌표를 얻는다.
               * @name getTopY
               * @memberof fighters
               * @static
               * @function
               * @param {number[]} p - 기준 좌표
               * @returns {number} 계산한 수치
               * @throws {Error} 직접 발생시키는 예외는 없다.
               */
              (p) => p[1],
            ),
          ),
        ),
        high = Math.ceil(
          Math.max(
            ...vertices.map(
              /**
               * 주사선 끝점 계산용 세로 좌표를 얻는다.
               * @name getBottomY
               * @memberof fighters
               * @static
               * @function
               * @param {number[]} p - 기준 좌표
               * @returns {number} 계산한 수치
               * @throws {Error} 직접 발생시키는 예외는 없다.
               */
              (p) => p[1],
            ),
          ),
        );
      c.fillStyle = fillColor;
      for (let y = low; y < high; y++) {
        const cross = [];
        for (let a = 0, b = vertices.length - 1; a < vertices.length; b = a++) {
          const p = vertices[a],
            q = vertices[b],
            line = y + 0.5;
          if (p[1] > line !== q[1] > line)
            cross.push(p[0] + ((line - p[1]) * (q[0] - p[0])) / (q[1] - p[1]));
        }
        cross.sort(
          /**
           * 교차점을 왼쪽부터 정렬하기 위해 차이를 구한다.
           * @name compareCrossings
           * @memberof fighters
           * @static
           * @function
           * @param {number} a - 첫 교차점
           * @param {number} b - 둘째 교차점
           * @returns {number} 계산한 수치
           * @throws {Error} 직접 발생시키는 예외는 없다.
           */
          (a, b) => a - b,
        );
        for (let i = 0; i + 1 < cross.length; i += 2)
          c.fillRect(
            Math.ceil(cross[i] - 0.5),
            y,
            Math.ceil(cross[i + 1] - 0.5) - Math.ceil(cross[i] - 0.5),
            1,
          );
      }
    };
    /**
     * 정수 좌표로 반올림한 사각형을 채운다.
     * @name rect
     * @memberof fighters
     * @static
     * @function
     * @param {string} fillColor - 도형 채우기 색상
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @param {number} y - 세로 위치 또는 변위(픽셀)
     * @param {number} width - 가로 폭(픽셀)
     * @param {number} height - 세로 길이(픽셀)
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    const rect = (fillColor, x, y, w, h) => {
      c.fillStyle = fillColor;
      c.fillRect(Math.round(x), Math.round(y), w, h);
    };
    /**
     * 기준 좌표에 가로와 세로 오프셋을 더한다.
     * @name add
     * @memberof fighters
     * @static
     * @function
     * @param {number[]} p - 기준 좌표
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @param {number} y - 세로 위치 또는 변위(픽셀)
     * @returns {number[]} 계산한 좌표 또는 자세 채널
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    const add = (p, x, y) => [p[0] + x, p[1] + y];
    const cycle = Math.sin(t * 2 * Math.PI),
      wave = Math.cos(t * 2 * Math.PI);
    const walk = pose === 'walk',
      duck = pose === 'crouch',
      block = pose === 'guard',
      air = pose === 'jump' || pose === 'throw';
    const atk = pose === 'attack',
      hit = pose === 'hit' || pose === 'throw';
    /**
     * 공격 준비와 타격 및 회수의 강도 곡선을 계산한다.
     * @name burst
     * @memberof fighters
     * @static
     * @function
     * @param {number} v - 보간하거나 제한할 수치
     * @returns {number} 계산한 수치
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    const burst = (v) =>
      v < 0.22
        ? -Math.sin((v / 0.22) * Math.PI) * 0.23
        : v < 0.48
          ? Math.sin((((v - 0.22) / 0.26) * Math.PI) / 2)
          : Math.pow(Math.max(0, 1 - (v - 0.48) / 0.52), 0.8);
    const cross =
      atk && style === 0 && move === 2
        ? samplePose(
            [
              [0, 0, 0],
              [0.18, 1, 0],
              [0.26, 0, 1],
              [0.46, 0, 0.95],
              [1, 0, 0],
            ],
            t,
          )
        : null;
    let strike = cross ? cross[1] : atk ? burst(t) : 0;
    const load = cross ? cross[0] : atk ? Math.max(0, 1 - Math.abs(t - 0.18) / 0.18) : 0;
    const follow = atk ? Math.max(0, 1 - Math.abs(t - 0.57) / 0.31) : 0;
    const low = [0, 2, -2, 7, -1, 0, -5, 1][id],
      weight = id === 6 ? 6.85 : id === 2 ? 3 : id === 5 ? 1.8 : 0;
    const sway =
      !atk && !hit && !block && !duck && !air ? [1, 2.5, 0.7, 1.6, 1.5, 1.25, 0.85, 1.25][id] * wave : 0;
    const dip = duck ? 19 : air ? 5 : block ? 5 : walk ? 2 * Math.abs(cycle) : 1.4 * cycle;
    const hips = [(hit ? -5 : 0) + strike * 4 + sway, -39 + dip + low + load * (move === 2 ? 7 : 4)];
    const chest = add(
      hips,
      [1, 4, 0, 7, 3, 3, 6, 5][id] +
        (hit ? -9 : 0) +
        sway -
        load * 5 +
        follow * 3 +
        (atk ? strike * (id === 3 ? 8 : 5) : 0),
      -24 - weight + (duck ? 5 : 0),
    );
    const surge = runner && atk ? Math.max(0, strike) : 0;
    const windup = runner && atk && t < 0.48 ? Math.sin((Math.PI * t) / 0.48) : 0;
    if (runner && atk) {
      if (move === 0) {
        hips[0] += 6 * surge - 3 * windup;
        chest[0] += 13 * surge - 6 * windup;
        chest[1] += 6 * surge - 5 * windup;
      } else if (move === 1) {
        chest[0] -= 15 * surge;
        chest[1] += 4 * surge;
      } else if (move === 2) {
        chest[0] += 6 * surge;
        chest[1] += 3 * surge;
      }
    }
    const fitting = pose === 'fitHelmet',
      drawing = pose === 'drawPipes';
    const vascoReady = id === 2 && pose === 'idle' ? lift * lift * (3 - 2 * lift) : 0;
    if (vascoReady) {
      hips[0] += (-2 - hips[0]) * vascoReady;
      hips[1] += (-46 + 0.7 * cycle - hips[1]) * vascoReady;
      chest[0] += (-4 + 0.45 * wave - chest[0]) * vascoReady;
      chest[1] += (-72 + 0.7 * cycle - chest[1]) * vascoReady;
    }
    const stalking = id === 7 && pose === 'idle';
    const ready = id === 4 && armed && (pose === 'idle' || walk);
    /**
     * 보간 비율의 시작과 끝을 완만하게 만든다.
     * @name smooth
     * @memberof fighters
     * @static
     * @function
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @returns {number} 계산한 수치
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    const smooth = (x) => {
      x = Math.max(0, Math.min(1, x));
      return x * x * (3 - 2 * x);
    };
    const settle = drawing ? smooth((t - 0.6) / 0.4) : ready ? 1 : 0;
    const lean = fitting ? smooth(t) : drawing ? 1 - smooth(t / 0.32) : 0;
    hips[1] += 4 * settle;
    chest[1] += 4 * settle;
    chest[0] += 3 * settle + 10 * lean;
    chest[1] -= 3 * lean;
    const shell = [16 + (reach - 16) * smooth(t), -56 - 18 * smooth(t) - 18 * Math.sin(Math.PI * t)];
    const jay = atk && style === 4 && move < 3 ? jayMotion(move, armed, t) : null;
    if (jay) {
      if (from >= 0 && from < 3 && t < 0.23) {
        const prior = jayMotion(from, armed, exitFrame / 23);
        const u = t / 0.23,
          blend = 1 - u * u * (3 - 2 * u);
        jay.forEach(
          /**
           * 직전 공격에서 현재 공격으로 관절값을 이어 준다.
           * @name blendPriorPose
           * @memberof fighters
           * @static
           * @function
           * @param {number} v - 보간하거나 제한할 수치
           * @param {number} i - 처리 중인 항목의 순서
           * @returns {number} 계산한 수치
           * @throws {Error} 직접 발생시키는 예외는 없다.
           */
          (v, i) => (jay[i] = v + (prior[i] - v) * blend),
        );
      }
      hips[0] = jay[0];
      hips[1] = -40 + jay[1];
      chest[0] = hips[0] + 3 + jay[2];
      chest[1] = hips[1] - 24 + Math.abs(jay[2]) * 0.18;
    }
    const hookPose = atk && style === 5 && move === 0 ? hookMotion(hook, t) : null;
    const spin = atk && style === 5 && move === 1 ? samplePose(spinKeys, t) : null;
    const slam = pose === 'kimSlam' ? samplePose(slamKeys, t) : null;
    const kimPose = hookPose || spin || slam;
    if (kimPose) {
      hips[0] = kimPose[0];
      hips[1] = kimPose[1];
      chest[0] = hips[0] + kimPose[2];
      chest[1] = hips[1] - Math.sqrt(26 * 26 - kimPose[2] ** 2);
    }
    const bulky = id === 6,
      kwon = style === 6 ? kwonMotion(pose, move, t, beat) : null;
    if (kwon) {
      hips[0] = kwon[0];
      hips[1] = kwon[1];
      chest[0] = hips[0] + kwon[2];
      chest[1] = hips[1] - Math.sqrt(32 * 32 - kwon[2] ** 2);
    }
    const olly = stalking ? ollyGuard : style === 7 ? ollyMotion(pose, t, beat) : null;
    if (olly) {
      hips[0] = olly[0];
      hips[1] = olly[1];
      chest[0] = hips[0] + olly[2];
      chest[1] = hips[1] - Math.sqrt(26 ** 2 - olly[2] ** 2);
      if (stalking) {
        chest[0] += 0.5 * cycle;
        chest[1] += 0.7 * cycle;
      }
    }
    const suspended = pose === 'kwonAirHit' || pose === 'kwonCaptive';
    const snap = pose === 'kwonAirHit' ? Math.max(0, 1 - t) : 0;
    if (suspended) {
      chest[0] -= 3 + (beat % 3 === 1 ? 9 : 5) * snap;
      chest[1] -= beat % 3 === 2 ? 6 * snap : 0;
    }
    const dashDrive = pose === 'kimDash' ? Math.sin(Math.PI * (0.13 + 0.74 * t)) : 0;
    if (dashDrive) {
      hips[1] += 7 * dashDrive;
      chest[0] += 12 * dashDrive;
      chest[1] += 10 * dashDrive;
    }
    if (hit && reaction) {
      const recoil = 1 - smooth(t);
      chest[0] -= (reaction === 'hookHeavy' ? 13 : reaction === 'hookRight' ? 5 : 9) * recoil;
      chest[1] += (reaction === 'spinKick' ? 8 : reaction === 'hookRight' ? 4 : -3) * recoil;
    }
    const track =
      pose === 'ollyDown'
        ? [
            [0, ...stance],
            [0.22, ...offBalance],
            [0.55, ...tucked],
            [0.79, ...contact],
            [1, ...grounded],
          ]
        : pose === 'ollyVictim'
          ? [
              [0, ...stance],
              [0.22, -33, -0.35, 23, -11, -16, -9, 24, -48, 11, -45],
              [0.49, -29, -2.0, 0, -62, 11, -63, -15, -12, -9, -14],
              [0.62, -29, -2.8, -2, -66, 9, -68, -13, -11, -6, -10],
              [0.76, ...contact],
              [1, ...grounded],
            ]
          : fallTracks[pose];
    let bodyAngle = 0,
      feetFront,
      feetRear,
      wristFront,
      wristRear;
    if (track) {
      const k = samplePose(track, t),
        spread = [0, -3, 4, 2, -2, 3, 5, 1][id];
      // Inverse torso transform lets each limb solve directly to its independent target.
      // Style-specific reactions peak on impact and fade into the shared standing pose.
      const impact = Math.min(1, Math.abs(k[1]));
      const [tuck, brace] = [
        [3, 4],
        [12, -9],
        [-4, 10],
        [15, 5],
        [8, -6],
        [5, 9],
        [-2, 13],
        [6, -3],
      ][id];
      k[5] -= impact * tuck;
      k[6] += impact * brace;
      k[7] -= impact * (id === 1 ? 12 : id === 4 ? 7 : 0);
      bodyAngle = k[1];
      const cs = Math.cos(bodyAngle),
        sn = Math.sin(bodyAngle);
      /**
       * 몸통 회전에 맞게 지역 좌표를 변환한다.
       * @name localPoint
       * @memberof fighters
       * @static
       * @function
       * @param {number} x - 가로 위치 또는 변위(픽셀)
       * @param {number} y - 세로 위치 또는 변위(픽셀)
       * @returns {number[]} 계산한 좌표 또는 자세 채널
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      const localPoint = (x, y) => [x * cs + (y - k[0]) * sn, -39 - x * sn + (y - k[0]) * cs];
      hips[0] = 0;
      hips[1] = -39;
      chest[0] = 2;
      chest[1] = -63 - weight;
      c.translate(0, k[0]);
      c.rotate(bodyAngle);
      c.translate(0, 39);
      ((feetFront = localPoint(k[2] + spread, k[3])), (feetRear = localPoint(k[4] - spread, k[5])));
      ((wristFront = localPoint(k[6] + spread, k[7])), (wristRear = localPoint(k[8] - spread, k[9])));
    }
    const kick = atk && style === 0 && move === 1 ? axeKick(t) : null;
    if (kick) {
      hips[0] -= 6 * kick[2];
      const lean = 0.51 * kick[2];
      chest[0] = hips[0] + 1 - 24 * Math.sin(lean);
      chest[1] = hips[1] - 24 * Math.cos(lean);
    }
    const grapple = ['grip', 'lift', 'slam'].includes(pose);
    const weave = pose === 'weave' || (atk && style === 1 && move === 3);
    const charge = pose === 'charge';
    const arch = Math.sin(Math.PI * t);
    if (weave) {
      hips[1] += 9 * arch;
      chest[1] += 15 * arch;
      chest[0] += 10 * Math.sin(t * 2 * Math.PI);
    }
    if (charge) {
      hips[1] += 6;
      chest[0] += 6;
      chest[1] += 10;
    }
    if (pose === 'lift') {
      hips[1] += 9 * (1 - t);
      chest[1] += 12 * (1 - t);
      chest[0] += 5 * (1 - t);
    }
    if (pose === 'slam') {
      hips[1] += 9 * t;
      chest[1] += 15 * t;
      chest[0] += 9 * t;
    }
    let head = add(chest, 2, -10),
      elbow1 = add(chest, -9, 14),
      fist1 = add(chest, 2, -1);
    let elbow2 = add(chest, 12, 12),
      fist2 = add(chest, 19, -3);
    let backK = add(hips, -10, 18),
      frontK = add(hips, 15, 17);
    let backF = [-17, -4],
      frontF = [18, -3];
    backF[0] -= 7 * settle;
    frontF[0] += 7 * settle;
    frontK[0] += 5 * settle;
    backK[0] -= 4 * settle;
    if (id === 1) {
      fist1 = add(chest, 3, -7);
      fist2 = add(chest, 15, -8);
      elbow2 = add(chest, 11, 9);
    }
    if (id === 2) {
      fist1 = add(chest, -2, -3);
      fist2 = add(chest, 18, -5);
      backF[0] -= 3;
    }
    if (id === 3) {
      fist1 = add(chest, 4, 9);
      fist2 = add(chest, 23, 5);
      elbow2 = add(chest, 10, 16);
    }
    if (id === 0) {
      fist2[0] += 3;
      head[0] -= 1;
      frontF[0] += 2;
    }
    if (id === 1) {
      head[0] += 2 + sway;
      head[1] += 1;
      backF[0] += 4;
      frontF[0] -= 2;
      fist2[1] -= 2;
    }
    if (id === 2) {
      backK[0] -= 3;
      elbow1[0] -= 3;
      frontK[0] += 3;
      frontF[0] += 4;
      fist1[1] -= 3;
    }
    if (id === 3) {
      backK[0] -= 3;
      backF[0] -= 6;
      frontF[0] += 6;
      head[0] += 3;
      elbow1[0] -= 3;
      fist1[1] += 2;
    }
    if (vascoReady) {
      const kneeAngle = ((-21 + 2 * wave) * Math.PI) / 180;
      const raised = add(hips, 4 + 23 * Math.cos(kneeAngle), 23 * Math.sin(kneeAngle));
      frontK = toward(frontK, raised, vascoReady);
      frontF = toward(frontF, add(raised, -5, 22), vascoReady);
      const [knee, ankle] = solveJoint(add(hips, -5, 0), [-8, -4], 22, 22, -1);
      backK = toward(backK, knee, vascoReady);
      backF = toward(backF, ankle, vascoReady);
      fist1 = toward(fist1, add(head, -4, -3 + 0.6 * cycle), vascoReady);
      fist2 = toward(fist2, add(head, 10, -4 - 0.4 * cycle), vascoReady);
    }
    if (walk) {
      backF = add(backF, cycle * 10, -Math.max(0, wave) * 6);
      frontF = add(frontF, -cycle * 10, -Math.max(0, -wave) * 6);
      frontK[0] -= cycle * 7;
      backK[0] += cycle * 7;
    }
    if (duck || block) {
      frontK[0] += 5;
      backK[0] -= 4;
      fist2 = add(chest, 13, -10);
      fist1 = add(chest, 6, -7);
      elbow2 = add(chest, 14, 4);
    }
    if (air) {
      frontK = add(hips, 17, 2);
      frontF = add(frontK, -4, 13);
      backK = add(hips, -5, 12);
      backF = add(backK, -12, 9);
    }
    if (hit) {
      head[0] -= 4;
      elbow2 = add(chest, 18, 3);
      fist2 = add(chest, 23, -8);
      fist1 = add(chest, -15, -9);
    }
    /**
     * 두 좌표 사이에서 주어진 비율의 위치를 구한다.
     * @name toward
     * @memberof fighters
     * @static
     * @function
     * @param {number[]} p - 기준 좌표
     * @param {number[]} target - 도달하려는 좌표
     * @param {number} v - 보간하거나 제한할 수치
     * @returns {number[]} 계산한 좌표 또는 자세 채널
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function toward(p, target, v) {
      return p.map(
        /**
         * 각 좌표 성분을 목표 쪽으로 이동한다.
         * @name lerpComponent
         * @memberof fighters
         * @static
         * @function
         * @param {number} n - 순서 또는 계산 기준값
         * @param {number} i - 처리 중인 항목의 순서
         * @returns {number} 계산한 수치
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (n, i) => n + (target[i] - n) * v,
      );
    }
    if (atk) {
      // Pivot through the grounded foot; the rear heel rises before the shoulder releases.
      backF = add(backF, -4 * load, -3 * Math.max(0, strike));
      frontK = add(frontK, 3 * load, 1.5 * load);
      const chamber = add(chest, move === 2 ? 0 : -12, move === 2 ? 20 : 8);
      fist2 = toward(fist2, chamber, load * 0.53);
      elbow1[0] -= load * 5;
      if (style === 3 && move > 1) {
        head[1] += 4 * load - 4 * follow;
        backK[0] -= 4 * load;
        frontK[0] += 4 * load;
      }
      const armTargets = [
        [
          [34, -4],
          [3, -6],
          [41, -2],
          [1, 13],
        ],
        [
          [36, -4],
          [25, 11],
          [18, -24],
          [9, -9],
        ],
        [
          [10, -9],
          [0, -4],
          [14, -12],
          [0, -2],
        ],
        [
          [31, 4],
          [24, 7],
          [18, -15],
          [15, 5],
        ],
        [
          [36, -4],
          [18, 1],
          [12, -10],
          [28, -15],
        ],
        [
          [26, -6],
          [8, -8],
          [28, -12],
          [6, -3],
        ],
        [
          [42, -4],
          [17, -1],
          [30, -1],
          [28, -9],
        ],
        [
          [32, 4],
          [24, -9],
          [28, 5],
          [29, 0],
        ],
      ];
      const target = armTargets[style][move];
      fist2 = toward(fist2, add(chest, ...target), strike);
      if (style === 0 && move === 2) {
        // Rear cross: lead hand stays at the cheek while the rear shoulder rotates through.
        fist1 = toward(fist1, add(chest, -7, 14), load);
        fist1 = toward(fist1, add(chest, 38, -3), strike);
        fist2 = toward(fist2, add(chest, 10, -9), strike);
      }
      if (style === 4) {
        const v = Math.max(0, strike);
        fist1 = toward(fist1, add(chest, move === 2 ? 35 : move === 3 ? 22 : 4, move === 2 ? 3 : -8), v);
        chest[0] += 3 * v;
        head[0] += 2 * v;
        if (from >= 0 && from < 3 && t < 0.34) {
          const blend = 1 - t / 0.34;
          fist2 = toward(fist2, add(chest, ...armTargets[4][from]), blend);
          fist1 = toward(fist1, add(chest, from === 2 ? 35 : 4, from === 2 ? 3 : -8), blend);
        }
      }
      if (style === 3) fist1 = toward(fist1, add(chest, target[0] - 8, target[1] + 5), strike);
      if ((style === 2 && move > 0) || (style === 3 && move === 1)) {
        const foot = style === 3 ? [34, 20] : move === 2 ? [14, -3] : [44, 18];
        frontK = toward(frontK, add(hips, 23, move === 2 ? -17 : 6), strike);
        frontF = toward(frontF, add(hips, ...foot), strike);
        if (runner && move === 1) {
          frontF = toward(frontF, add(hips, 39, -29), surge);
          fist2 = toward(fist2, add(chest, 10, -8), surge);
        } else if (runner && move === 2) {
          frontF = toward(frontF, add(hips, 19, 3), surge);
          backF = toward(backF, add(hips, -30, 22), Math.min(1, surge + windup));
          fist2 = toward(fist2, add(chest, 16, -7), surge);
        }
      }
    }
    if (dashDrive) {
      backF[0] -= 9 * dashDrive;
      frontF[0] += 8 * dashDrive;
      fist1 = add(chest, -2, 0);
      fist2 = add(chest, 17, -7);
    }
    if (id === 5 || kimPose) {
      if (pose === 'idle' || walk) {
        fist1 = add(chest, 1, -5 + cycle);
        fist2 = add(chest, 20, -5);
        backF[0] -= 3;
        frontF[0] += 4;
      }
      if (hookPose) {
        backF = add(backF, -2, -Math.max(0, hookPose[0]) * 0.48);
        frontF = [22, -3];
        head[0] += 2 * Math.sin(Math.PI * t);
      }
      if (spin) {
        frontF = add(hips, spin[3], spin[4]);
        backF = [-10, -3];
        fist2 = add(chest, 17 - 16 * spin[5], -5 + 10 * spin[5]);
        fist1 = add(chest, -2 - 14 * spin[5], 1);
      }
      if (slam) {
        fist2 = [slam[3] + 2, slam[4] - 1];
        fist1 = [slam[3] - 4, slam[4] + 3];
        backF = [-17, -4];
        frontF = [23, -3];
      }
    }
    if (bulky && !kwon && !track) {
      head[1] -= 3;
      frontF[0] += 4;
      backF[0] -= 4;
      if (pose === 'idle' || walk) {
        fist1 = add(chest, 1, -6 + cycle * 0.65);
        fist2 = add(chest, 24, -7 - cycle * 0.6);
      }
      if (block || duck) {
        fist1 = add(chest, 4, -11);
        fist2 = add(chest, 16, -13);
      }
      if (air) {
        frontF = add(hips, 24, 15);
        backF = add(hips, -17, 26);
      }
    }
    if (kwon) {
      fist1 = add(chest, kwon[3], kwon[4]);
      fist2 = add(chest, kwon[5], kwon[6]);
      backF = [kwon[7], kwon[8]];
      frontF = [kwon[9], kwon[10]];
    }
    if (olly) {
      head[0] += olly[2] * 0.25;
      head[1] += Math.abs(olly[2]) * 0.1;
    }
    if (id === 7 && walk) {
      fist1 = add(chest, 1, -4 + cycle);
      fist2 = add(chest, 20, -2 - cycle);
      backF[0] -= 3;
      frontF[0] += 1;
    }
    if (olly) {
      fist1 = add(chest, olly[3], olly[4]);
      fist2 = add(chest, olly[5], olly[6]);
      backF = olly.slice(7, 9);
      frontF = olly.slice(9, 11);
    }
    if (suspended) {
      const sway = Math.sin(Math.PI * t);
      frontF = add(hips, 12 - 9 * sway, 25 - 7 * snap);
      backF = add(hips, -14 - 5 * sway, 29 - 5 * sway);
      [frontK, frontF] = solveJoint(add(hips, 4, 0), frontF, 22, 22, -1);
      [backK, backF] = solveJoint(add(hips, -5, 0), backF, 22, 22, -1);
      fist2 = add(chest, 21 + 5 * snap, 4 - 5 * sway);
      fist1 = add(chest, -12 - 5 * snap, 10 - 3 * sway);
      [elbow1, fist1] = solveJoint(add(chest, -5, 2), fist1, 16, 15, -1);
      [elbow2, fist2] = solveJoint(add(chest, 6, 2), fist2, 16, 15, 1);
    }
    if (weave) {
      fist1 = add(chest, 3, -7);
      fist2 = add(chest, 13, -9);
      elbow1 = add(chest, -7, 6);
      elbow2 = add(chest, 13, 7);
      backF[0] -= 3;
      frontF[0] += 4;
    }
    if (charge) {
      frontF = add(hips, 9, -7);
      frontK = add(hips, 22, -15);
      fist2 = add(frontF, 1, -5);
      elbow2 = add(frontF, 2, -1);
      fist1 = add(chest, 2, -7);
    }
    if (grapple) {
      const h = pose === 'lift' ? 8 - 32 * t : pose === 'slam' ? -21 + 48 * t : 4;
      const reach = pose === 'slam' ? 13 + 12 * t : 21;
      fist2 = add(chest, reach, h);
      fist1 = add(chest, reach - 7, h + 6);
      backF[0] -= 4;
      frontF[0] += 2;
    }
    if (track) {
      frontF = feetFront;
      backF = feetRear;
      fist2 = wristFront;
      fist1 = wristRear;
      head[0] += 3 * Math.abs(Math.sin(bodyAngle));
    }
    if (pose === 'held') {
      fist1 = add(chest, 5, -4);
      fist2 = add(chest, 17, -5);
      elbow1 = add(chest, -9, 6);
      elbow2 = add(chest, 16, 5);
      frontK = add(hips, 12, 9);
      frontF = add(frontK, -3, 15);
      backK = add(hips, -4, 14);
      backF = add(backK, -12, 13);
    }
    if (kick) {
      frontF = add(hips, 4 + kick[0], kick[1]);
      backF = [-17, -4];
      head[0] -= 3 * kick[2];
    }
    /**
     * 관절의 둥근 연결부를 그린다.
     * @name joint
     * @memberof fighters
     * @static
     * @function
     * @param {number[]} p - 기준 좌표
     * @param {number} r - 반지름 또는 우측 변위
     * @param {string} color - 표시 색상
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function joint(p, r, color) {
      for (let dy = -r; dy <= r; dy++) {
        const span = Math.floor(Math.sqrt(r * r - dy * dy));
        rect(color, p[0] - span, p[1] + dy, span * 2 + 1, 1);
      }
    }
    /**
     * 뼈의 양 끝을 연결해 팔다리와 명암을 표현한다.
     * @name limb
     * @memberof fighters
     * @static
     * @function
     * @param {number[]} a - 첫 번째 지점
     * @param {number[]} b - 두 번째 지점
     * @param {number} width - 가로 폭(픽셀)
     * @param {number} v - 보간하거나 제한할 수치
     * @param {string[]} colors - 밝기별 색상 팔레트
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function limb(a, b, w, v, colors) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        d = Math.hypot(dx, dy) || 1,
        n = [-dy / d, dx / d];
      /**
       * 뼈에 수직인 방향으로 경계 좌표를 이동한다.
       * @name edge
       * @memberof fighters
       * @static
       * @function
       * @param {number[]} p - 기준 좌표
       * @param {number} k - 수직 방향의 변위
       * @returns {number[]} 계산한 좌표 또는 자세 채널
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      const edge = (p, k) => add(p, n[0] * k, n[1] * k);
      /**
       * 팔다리의 길이 방향을 따라 색 띠를 채운다.
       * @name ribbon
       * @memberof fighters
       * @static
       * @function
       * @param {string} fillColor - 도형 채우기 색상
       * @param {number} l - 좌측 시작 오프셋
       * @param {number} r - 반지름 또는 우측 변위
       * @param {number} bl - 좌측 끝 오프셋
       * @param {number} br - 우측 끝 오프셋
       * @returns {void} 별도의 반환값 없음
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      function ribbon(fillColor, l, r, bl, br) {
        poly(fillColor, [edge(a, l), edge(b, bl), edge(b, br), edge(a, r)]);
      }
      ribbon(ink, -w - 1, w + 1, -v - 1, v + 1);
      ribbon(colors[1], -w, w, -v, v);
      ribbon(colors[0], -w + 0.4, -w * 0.18, -v + 0.5, -v * 0.22);
      ribbon(colors[2], w * 0.55, w, v * 0.55, v);
    }
    // Along the bone and across it, in native pixels. Seams and muscle planes
    // stay attached when an elbow folds or a kicking leg swings overhead.
    /**
     * 뼈의 방향을 기준으로 옷감을 그리는 함수를 만든다.
     * @name panel
     * @memberof fighters
     * @static
     * @function
     * @param {number[]} a - 첫 번째 지점
     * @param {number[]} b - 두 번째 지점
     * @returns {Function} 좌표와 상태를 받아 그리는 함수
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function panel(a, b) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        length = Math.hypot(dx, dy) || 1;
      /**
       * 상대 좌표로 정의한 옷감 모양을 채운다.
       * @name fillPanel
       * @memberof fighters
       * @static
       * @function
       * @param {string} color - 표시 색상
       * @param {number[][]} points - 다각형의 꼭짓점 목록
       * @returns {void} 별도의 반환값 없음
       * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
       */
      return (color, points) =>
        poly(
          color,
          points.map(
            /**
             * 뼈를 따른 길이와 폭을 화면 좌표로 변환한다.
             * @name mapPanelVertex
             * @memberof fighters
             * @static
             * @function
             * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
             * @returns {number[]} 계산한 좌표 또는 자세 채널
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            ([t, side]) => [a[0] + t * dx - (side * dy) / length, a[1] + t * dy + (side * dx) / length],
          ),
        );
    }
    /**
     * 발목과 발의 각도에 맞춰 신발을 그린다.
     * @name shoe
     * @memberof fighters
     * @static
     * @function
     * @param {number[]} p - 기준 좌표
     * @param {boolean} front - 앞쪽 다리 여부
     * @param {number} angle - 회전 각도
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function shoe(p, front, angle) {
      const cs = Math.cos(angle),
        sn = Math.sin(angle);
      /**
       * 신발의 부분 도형을 회전해 그린다.
       * @name shape
       * @memberof fighters
       * @static
       * @function
       * @param {string} color - 표시 색상
       * @param {number[][]} points - 다각형의 꼭짓점 목록
       * @returns {void} 별도의 반환값 없음
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      const shape = (color, points) =>
        poly(
          color,
          points.map(
            /**
             * 신발 꼭짓점을 발목 주변으로 회전한다.
             * @name rotateShoePoint
             * @memberof fighters
             * @static
             * @function
             * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
             * @returns {number[]} 계산한 좌표 또는 자세 채널
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            ([x, y]) => [p[0] + x * cs - y * sn, p[1] + x * sn + y * cs],
          ),
        );
      /**
       * 신발의 색상 패치를 채운다.
       * @name patch
       * @memberof fighters
       * @static
       * @function
       * @param {string} color - 표시 색상
       * @param {number} x - 가로 위치 또는 변위(픽셀)
       * @param {number} y - 세로 위치 또는 변위(픽셀)
       * @param {number} width - 가로 폭(픽셀)
       * @param {number} height - 세로 길이(픽셀)
       * @returns {void} 별도의 반환값 없음
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      const patch = (color, x, y, w, h) =>
        shape(color, [
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
        ]);
      shape(ink, [
        [-5, -4],
        [3, -3],
        [5, -1],
        [10, 0],
        [11, 3],
        [10, 4],
        [-6, 4],
      ]);
      shape(front ? '#677385' : '#435063', [
        [-4, -3],
        [2, -2],
        [4, 0],
        [8, 1],
        [9, 2],
        [-5, 2],
      ]);
      if (id === 1) {
        patch('#313f58', -4, -5, 7, 4);
        patch('#c5c9bd', 0, -4, 3, 1);
      }
      if (id === 2) {
        patch('#352e31', -5, -6, 8, 6);
        patch('#907456', 1, -4, 2, 3);
      }
      if (bulky) {
        shape(ink, [
          [-7, -8],
          [4, -8],
          [6, -3],
          [12, -1],
          [13, 3],
          [11, 5],
          [-8, 5],
        ]);
        shape(front ? '#99704b' : '#785641', [
          [-6, -7],
          [3, -7],
          [5, -2],
          [11, 0],
          [12, 2],
          [-7, 2],
        ]);
        patch('#bf9163', -4, -6, 5, 1);
        patch('#593d34', 1, -4, 4, 1);
        patch('#d3a97a', 3, -2, 3, 1);
        patch('#4b3d3d', -7, 2, 19, 2);
        return;
      }
      const leather = id === 3 || id === 5 || id === 7;
      shape(leather ? '#302d36' : front ? '#86909c' : '#576477', [
        [-4, -4],
        [1, -4],
        [4, -1],
        [8, 0],
        [9, 2],
        [-5, 2],
      ]);
      shape(leather ? '#554a50' : '#acb3b6', [
        [-4, -3],
        [-2, -3],
        [0, 0],
        [3, 1],
        [-1, 1],
        [-4, -1],
      ]);
      if (leather) {
        patch('#292631', -5, 2, 5, 2);
        patch('#73646a', 5, 0, 4, 1);
      } else {
        patch('#d8d7cc', -5, 2, 15, 1);
        patch('#d0d1cc', 0, -3, 3, 1);
        patch('#bcc3c7', 2, -1, 3, 1);
      }
    }
    /**
     * 무릎과 발목을 연결해 바지와 신발을 그린다.
     * @name leg
     * @memberof fighters
     * @static
     * @function
     * @param {boolean} front - 앞쪽 다리 여부
     * @param {number[]} knee - 무릎 좌표
     * @param {number[]} foot - 발목 좌표
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function leg(front, knee, foot) {
      const start = add(hips, bulky ? (front ? 6 : -6) : front ? 4 : -5, 0),
        sw = weight * 0.6 + (id === 3 ? 1 : 0);
      if (atk || grapple || slam || dashDrive || track || bulky || id === 7 || olly)
        [knee, foot] = solveJoint(start, foot, 22 + sw, 22 + sw, -1);
      if (olly && ['ollyMount', 'ollyPound', 'ollyRise'].includes(pose)) {
        const bend =
          pose === 'ollyMount' ? smooth((t - 0.32) / 0.54) : pose === 'ollyRise' ? 1 - smooth(t / 0.75) : 1;
        knee = toward(knee, [hips[0] + (front ? 15 : 3), -4], bend);
        foot = toward(foot, [hips[0] + (front ? -4 : -18), -3], bend);
      }
      const fillColor = front ? [denim, pants, seam] : [pants, seam, ink];
      limb(start, knee, 6.6 + sw + (bulky ? 2 : 0), 4.6 + sw + (bulky ? 2 : 0), fillColor);
      limb(knee, foot, 5 + sw + (bulky ? 1 : 0), 3.5 + sw, fillColor);
      const thigh = panel(start, knee),
        shin = panel(knee, foot);
      const width = 6 + sw + (bulky ? 2 : 0);
      // Trouser volume gathers at the bent knee and stacks over the shoe.
      thigh(fillColor[1], [
        [0.08, -width + 0.5],
        [0.19, -1],
        [0.4, -2],
        [0.64, -width * 0.53],
        [0.28, -width * 0.67],
      ]);
      thigh(fillColor[0], [
        [0.48, -2],
        [0.62, -3],
        [0.9, 0],
        [0.75, -0.5],
      ]);
      if (id === 1 || id === 4) {
        thigh(front ? (id === 1 ? '#72869d' : '#8b8690') : denim, [
          [0.1, -width + 0.6],
          [0.84, -4],
          [0.91, -3],
          [0.15, -width + 2],
        ]);
      } else if (id === 0 || id === 5 || bulky) {
        thigh(fillColor[2], [
          [0.08, -width + 1],
          [0.16, -1],
          [0.31, 1],
          [0.23, -2],
        ]);
      }
      shin(fillColor[0], [
        [0.16, -2],
        [0.31, -3.7],
        [0.55, -3.4],
        [0.72, -1.8],
        [0.43, -2],
      ]);
      shin(fillColor[2], [
        [0.73, 2],
        [0.79, -2],
        [0.84, -3],
        [0.82, 0],
      ]);
      shin(fillColor[0], [
        [0.84, -3],
        [0.91, 1],
        [0.94, 2],
        [0.91, -2],
      ]);
      joint(knee, Math.round(4 + sw), fillColor[1]);
      poly(fillColor[0], [add(knee, -4, -3), add(knee, 4, -1), add(knee, -2, 1)]);
      rect(fillColor[2], knee[0] - 1, knee[1] + 2, 4, 1);
      joint(foot, 3, fillColor[1]);
      const drive = kick ? kick[2] : Math.max(0, strike);
      const kicking = kick || (atk && ((style === 2 && move > 0) || (style === 3 && move === 1)));
      const angle =
        spin && front
          ? Math.atan2(foot[1] - knee[1], Math.max(1, foot[0] - knee[0])) * spin[5]
          : front && kicking
            ? Math.atan2(foot[1] - knee[1], Math.max(0.01, foot[0] - knee[0])) * drive
            : !front && kicking
              ? -0.28 * drive
              : 0;
      shoe(
        foot,
        front,
        vascoReady && front
          ? 0.68 * vascoReady
          : track
            ? -bodyAngle * 0.82
            : charge && front
              ? -0.9
              : angle,
      );
    }
    if (empowered) {
      for (const side of [-1, 1]) {
        const bend = side * 3 * Math.sin(t * 2 * Math.PI),
          x = hips[0] + side * 17;
        /**
         * 불꽃 모양의 장식을 그린다.
         * @name flame
         * @memberof fighters
         * @static
         * @function
         * @param {string} color - 표시 색상
         * @param {number} width - 가로 폭(픽셀)
         * @param {number} height - 세로 길이(픽셀)
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        const flame = (color, w, h) =>
          poly(color, [
            [x - side * 7, -6],
            [x + side * w, -19],
            [x + side * (w - 3), -34],
            [x + side * (w + 4) + bend, -48],
            [x + side * (w - 1), -42],
            [x + side * (w - 3) + bend, -h],
            [x + side * (w - 11), -44],
            [x + side * (w - 8), -30],
            [x - side * 4, -15],
          ]);
        flame('#573080', 10, 79);
        flame('#aa58f0', 7, 67);
        flame('#ecc5ff', 3, 50);
      }
      for (let j = 0; j < 12; j++) {
        const phase = (t + j * 0.137) % 1,
          side = j % 2 ? 1 : -1;
        const x = hips[0] + side * (13 + 6 * Math.sin(phase * Math.PI)),
          y = -5 - phase * 82;
        poly(j % 3 ? '#8150b6' : '#d1a0ff', [
          [x, y],
          [x + 2, y - 7],
          [x + 4, y - 11],
          [x + 3, y - 3],
        ]);
      }
    }
    if (spin && t > 0.23 && t < 0.68) {
      const angle = ((t - 0.23) / 0.45) * 3.8 - 3.25;
      for (let band = 0; band < (empowered ? 3 : 2); band++) {
        const edge = [],
          inner = [];
        for (let j = 0; j <= 12; j++) {
          const u = j / 12,
            a = angle - 1.72 + 1.72 * u;
          const r = 46 - band * 7,
            w = 3.5 * Math.sin(Math.PI * u);
          edge.push(add(hips, (r + w) * Math.cos(a), (21 + w) * Math.sin(a) - 5));
          inner.unshift(add(hips, r * Math.cos(a), 21 * Math.sin(a) - 5));
        }
        poly(
          empowered ? ['#4f2478', '#a651ee', '#f4c7ff'][band] : band ? '#413b4b' : '#11121a',
          edge.concat(inner),
        );
      }
    }
    joint(hips, 8, pants);
    leg(false, backK, backF);
    leg(true, frontK, frontF);
    /**
     * 어깨와 팔꿈치 및 손 위치에 맞춰 팔을 그린다.
     * @name arm
     * @memberof fighters
     * @static
     * @function
     * @param {boolean} near - 화면에 가까운 팔 여부
     * @param {number[]} elbow - 팔꿈치 좌표
     * @param {number[]} hand - 손의 좌표
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function arm(near, elbow, hand) {
      const sh = add(chest, bulky ? (near ? -14 : 12) : near ? -5 - weight : 6, bulky ? 0 : 2),
        muscle = weight * 0.65;
      if (atk || grapple) {
        // Keep the wrist in front of the shoulder as it returns to guard.
        const target = [Math.max(sh[0] + 3, hand[0]), hand[1]];
        [elbow, hand] = solveJoint(sh, target, 16 + muscle, 15 + muscle, 1);
        if (atk && ((style === 2 && move === 0) || (style === 4 && move === 1 && !armed)) && !near) {
          // Lead the elbow forward with the forearm folded for the elbow strike.
          const drive = Math.max(0, strike);
          const angle = runner ? 0.94 - 2.15 * windup - 0.68 * drive : 0.94 - drive * 1.12;
          const tip = add(sh, Math.cos(angle) * (16 + muscle), Math.sin(angle) * (16 + muscle));
          const wrist = add(
            tip,
            Math.cos(angle - 2.08) * (15 + muscle),
            Math.sin(angle - 2.08) * (15 + muscle),
          );
          if (runner) {
            const weight = Math.min(1, windup + drive);
            elbow = toward(elbow, tip, weight);
            hand = toward(hand, wrist, weight);
          } else [elbow, hand] = solveJoint(sh, toward(hand, wrist, drive), 16 + muscle, 15 + muscle, 1);
        }
      }
      if (vascoReady) {
        const [joint, wrist] = solveJoint(sh, hand, 16 + muscle, 15 + muscle, near ? -1 : 1);
        elbow = toward(elbow, joint, vascoReady);
        hand = wrist;
      }
      if (track) [elbow, hand] = solveJoint(sh, hand, 16 + muscle, 15 + muscle, near ? -1 : 1);
      if (hookPose) {
        const i = near ? 5 : 3,
          r = Math.PI / 180;
        elbow = add(sh, 16 * Math.cos(hookPose[i] * r), 16 * Math.sin(hookPose[i] * r));
        hand = add(elbow, 15 * Math.cos(hookPose[i + 1] * r), 15 * Math.sin(hookPose[i + 1] * r));
        if (empowered && near === (hook === 1) && t > 0.18 && t < 0.55) {
          const history = [];
          for (const lag of [0.14, 0.09, 0.04, 0]) {
            const pose = hookMotion(hook, Math.max(0, t - lag));
            const sx = pose[0] + pose[2] + (near ? -5 - weight : 6),
              sy = pose[1] - Math.sqrt(26 * 26 - pose[2] ** 2) + 2;
            history.push([
              sx + 16 * Math.cos(pose[i] * r) + 15 * Math.cos(pose[i + 1] * r),
              sy + 16 * Math.sin(pose[i] * r) + 15 * Math.sin(pose[i + 1] * r),
            ]);
          }
          for (let j = 1; j < history.length; j++)
            limb(history[j - 1], history[j], j * 0.95, j * 1.4, ['#f5d9ff', '#ba65fd', '#7031b4']);
        }
      }
      if (slam) [elbow, hand] = solveJoint(sh, hand, 16 + muscle, 15 + muscle, 1);
      if (jay) {
        const i = near ? 6 : 3,
          rad = Math.PI / 180;
        elbow = add(sh, 16 * Math.cos(jay[i] * rad), 16 * Math.sin(jay[i] * rad));
        hand = add(elbow, 15 * Math.cos(jay[i + 1] * rad), 15 * Math.sin(jay[i + 1] * rad));
      }
      const i = near ? 6 : 3,
        rad = Math.PI / 180;
      const guardAngle = pipeGuard[i + 2] * rad;
      let pipeAngle = guardAngle,
        pipeLength = 30;
      if (fitting || drawing || ready) {
        const rest = add(
          sh,
          16 * Math.cos(pipeGuard[i] * rad) + 15 * Math.cos(pipeGuard[i + 1] * rad),
          16 * Math.sin(pipeGuard[i] * rad) + 15 * Math.sin(pipeGuard[i + 1] * rad),
        );
        let target = rest;
        if (fitting) target = add(shell, near ? -8 : 5, 4);
        if (drawing) {
          const u = Math.max(0, Math.min(1, (t - (near ? 0 : 0.07)) / (near ? 1 : 0.93)));
          const back = add(sh, near ? -14 : -17, -11);
          const lift = add(sh, near ? -16 : -4, -24);
          target =
            u < 0.38
              ? toward([reach + (near ? -8 : 5), -70], back, smooth(u / 0.38))
              : u < 0.67
                ? toward(back, lift, smooth((u - 0.38) / 0.29))
                : toward(lift, rest, smooth((u - 0.67) / 0.33));
          pipeLength *= smooth((u - 0.38) / 0.27);
          pipeAngle = 1.92 + smooth((u - 0.4) / 0.6) * (guardAngle + (near ? 2 * Math.PI : 0) - 1.92);
        }
        [elbow, hand] = solveJoint(sh, target, 16, 15, near && !fitting ? -1 : 1);
      }
      if (bulky || kwon) {
        const len = bulky ? 21 : 16;
        // Rear elbow folds out when guarding, then drives behind the extending hand.
        [elbow, hand] = solveJoint(sh, hand, len, len - 1, near && hand[0] < sh[0] + 10 ? -1 : 1);
        const rearPunch =
          near &&
          ((pose === 'attack' && move === 0) || (pose === 'kwonBox' && (beat === 9 || beat % 3 === 1)));
        const sideHook = !near && pose === 'kwonBox' && beat !== 9 && beat % 3 === 2;
        if (rearPunch || sideHook) {
          // Key the elbows through the arc: the hook stays folded, the cross extends.
          const hit = pose === 'attack' ? 0.43 : 0.65,
            load = pose === 'attack' ? 0.31 : beat === 9 ? 0.44 : 0.23;
          const angles = sideHook
            ? [
                [0, 60, -63],
                [load, 100, -58],
                [0.46, 38, -29],
                [hit, 0, -69],
                [0.77, -18, -113],
                [1, 60, -63],
              ]
            : [
                [0, 108, -68],
                [load, 132, -123],
                [hit, 4, -16],
                [Math.min(0.85, hit + 0.1), 1, -14],
                [1, 108, -68],
              ];
          const [a, b] = samplePose(angles, t).map(
            /**
             * 관절 각도를 도에서 라디안으로 변환한다.
             * @name toRadians
             * @memberof fighters
             * @static
             * @function
             * @param {number} angle - 회전 각도
             * @returns {number} 계산한 수치
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            (angle) => (angle * Math.PI) / 180,
          );
          elbow = add(sh, len * Math.cos(a), len * Math.sin(a));
          hand = add(elbow, (len - 1) * Math.cos(b), (len - 1) * Math.sin(b));
        }
        const heavy =
          (pose === 'attack' && move === 0 && near) ||
          (pose === 'kwonBox' && near === (beat === 9 || beat % 3 === 1));
        if (
          heavy &&
          kwon &&
          ((pose === 'attack' && t > 0.34 && t < 0.56) || (pose === 'kwonBox' && t > 0.5 && t < 0.76))
        ) {
          for (let j = 0; j < 3; j++)
            poly(j === 1 ? '#fff4df' : '#dcbfae', [
              add(hand, -7, -4 + j * 4),
              add(hand, -23 - j * 3, -3 + j * 4),
              add(hand, -8, -2 + j * 4),
            ]);
        }
      }
      if (id === 7 || olly) [elbow, hand] = solveJoint(sh, hand, 16, 15, 1);
      if (pose === 'ollyClaw' && t > 0.27 && t < 0.83 && (beat === 2 || near === (beat === 0))) {
        const paths = [];
        for (const lag of [0.16, 0.09, 0.04, 0]) {
          const prev = ollyMotion(pose, Math.max(0, t - lag), beat);
          const cx = prev[0] + prev[2],
            cy = prev[1] - Math.sqrt(26 ** 2 - prev[2] ** 2);
          const sh = [cx + (near ? -5 : 6), cy + 2],
            i = near ? 3 : 5;
          paths.push(solveJoint(sh, [cx + prev[i], cy + prev[i + 1]], 16, 15, 1)[1]);
        }
        for (const sep of [-3, 0, 3]) {
          const outer = paths.map(
            /**
             * 공격 궤적의 바깥 가장자리를 만든다.
             * @name outerTrail
             * @memberof fighters
             * @static
             * @function
             * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
             * @param {number} i - 처리 중인 항목의 순서
             * @returns {number[]} 계산한 좌표 또는 자세 채널
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            ([x, y], i) => [x + 3 + i * 0.55, y + sep],
          );
          poly(sep ? '#b93453' : '#fa6575', [
            ...outer,
            ...outer
              .slice()
              .reverse()
              .map(
                /**
                 * 공격 궤적의 안쪽 가장자리를 만든다.
                 * @name innerTrail
                 * @memberof fighters
                 * @static
                 * @function
                 * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
                 * @param {number} i - 처리 중인 항목의 순서
                 * @returns {number[]} 계산한 좌표 또는 자세 채널
                 * @throws {Error} 직접 발생시키는 예외는 없다.
                 */
                ([x, y], i) => [x + 1, y + (3 - i) * 0.65],
              ),
          ]);
        }
      }
      const flesh = near ? [light, skin, shadow] : [skin, shadow, '#71474e'];
      limb(sh, elbow, 4.7 + muscle, 3.8 + muscle, flesh);
      limb(elbow, hand, 3.8 + muscle, 2.7, flesh);
      joint(elbow, Math.round(3 + muscle), flesh[1]);
      joint(hand, 3, flesh[1]);
      const upper = panel(sh, elbow),
        lower = panel(elbow, hand);
      if (id !== 5 && id !== 7) {
        // Broad forearm at the elbow narrows into the wrist tendons.
        const breadth = 3.8 + muscle;
        lower(flesh[1], [
          [0.06, -breadth + 0.6],
          [0.2, -breadth - 0.7],
          [0.4, -breadth],
          [0.82, -2],
          [0.62, 0],
          [0.27, 1],
        ]);
        lower(flesh[0], [
          [0.1, -2],
          [0.26, -breadth + 0.5],
          [0.46, -2],
          [0.68, -1],
          [0.35, -1],
        ]);
        lower(flesh[2], [
          [0.22, 2],
          [0.37, 0.4],
          [0.75, 0.6],
          [0.93, 1.6],
          [0.6, 1.4],
        ]);
      }
      if (bulky) {
        const sleeveEnd = toward(sh, elbow, 0.78),
          foldStart = toward(sh, elbow, 0.57);
        const fore = toward(elbow, hand, 0.3);
        // Sleeve and rolled cuff follow the upper arm as a continuous form.
        limb(sh, sleeveEnd, 9.2, 7.8, [shirt, fold, dark]);
        limb(foldStart, sleeveEnd, 8, 7.8, [shirt, fold, dark]);
        limb(toward(foldStart, sleeveEnd, 0.72), sleeveEnd, 7.8, 7.4, [fold, shirt, dark]);
        limb(elbow, fore, 6, 7.4, flesh);
        limb(fore, hand, 7.4, 4.3, flesh);
        lower(flesh[0], [
          [0.09, -4],
          [0.28, -6],
          [0.46, -4],
          [0.65, -2],
          [0.4, -2],
        ]);
        lower(flesh[2], [
          [0.21, 4],
          [0.38, 1],
          [0.62, 0],
          [0.87, 1],
          [0.56, 2],
        ]);
        upper(dark, [
          [0.44, 4],
          [0.49, -4],
          [0.55, -5],
          [0.52, 1],
        ]);
        const [x, y] = hand;
        poly(ink, [
          [x - 6, y - 3],
          [x - 3, y - 6],
          [x + 3, y - 6],
          [x + 7, y - 3],
          [x + 7, y + 2],
          [x + 3, y + 5],
          [x - 4, y + 4],
        ]);
        poly(flesh[1], [
          [x - 5, y - 2],
          [x - 2, y - 5],
          [x + 3, y - 5],
          [x + 6, y - 2],
          [x + 5, y + 2],
          [x + 2, y + 4],
          [x - 4, y + 3],
        ]);
        rect(flesh[0], x - 2, y - 4, 6, 2);
        rect(flesh[2], x, y + 2, 4, 1);
        rect(flesh[2], x + 2, y - 2, 1, 2);
        rect(flesh[2], x + 5, y - 1, 1, 2);
        return;
      }
      if (id === 7) {
        const cuff = toward(elbow, hand, 0.77);
        limb(sh, elbow, 5.3, 4.2, [shirt, fold, dark]);
        joint(sh, 4, fold);
        limb(elbow, cuff, 4.5, 3.7, [shirt, fold, dark]);
        limb(toward(elbow, hand, 0.55), cuff, 4, 4.1, ['#eddbc8', '#cab2ab', '#977d7c']);
        upper(shirt, [
          [0.25, -4],
          [0.46, -3],
          [0.81, 1],
          [0.65, 1],
        ]);
        lower(dark, [
          [0.18, 2],
          [0.31, -2],
          [0.44, -3],
          [0.34, 0],
        ]);
        if (
          stalking ||
          (olly && ['ollyRush', 'ollyDive', 'ollyClaw', 'ollyGrab', 'ollyThrow', 'ollyDash'].includes(pose))
        ) {
          // Turn the palm gradually as the wrist sweeps from behind the hip to full reach.
          const turn = -Math.PI * smooth((hand[0] - chest[0] + 9) / 29);
          const cs = Math.cos(turn),
            sn = Math.sin(turn);
          /**
           * 손 위치에 할퀴기 형상을 그린다.
           * @name claw
           * @memberof fighters
           * @static
           * @function
           * @param {string} fillColor - 도형 채우기 색상
           * @param {number[][]} vertices - 다각형 꼭짓점 목록
           * @returns {void} 별도의 반환값 없음
           * @throws {Error} 직접 발생시키는 예외는 없다.
           */
          const claw = (fillColor, vertices) =>
            poly(
              fillColor,
              vertices.map(
                /**
                 * 손을 중심으로 할퀴기 좌표를 회전한다.
                 * @name rotateClawVertex
                 * @memberof fighters
                 * @static
                 * @function
                 * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
                 * @returns {number[]} 계산한 좌표 또는 자세 채널
                 * @throws {Error} 직접 발생시키는 예외는 없다.
                 */
                ([x, y]) => add(hand, x * cs - y * sn, x * sn + y * cs),
              ),
            );
          claw(flesh[1], [
            [2, -3],
            [-3, -3],
            [-6, 0],
            [-5, 4],
            [-1, 4],
            [2, 1],
          ]);
          const digits = [
            [-4, -2, -10, 1],
            [-5, 0, -12, 4],
            [-4, 2, -10, 7],
          ];
          for (const [baseX, baseY, tipX, tipY] of digits) {
            const curl = cycle * 0.55;
            claw(flesh[0], [
              [baseX, baseY],
              [tipX + 2, tipY - 2],
              [tipX, tipY + curl],
              [tipX + 2, tipY + 2 + curl],
              [tipX + 2, tipY],
              [baseX + 1, baseY + 2],
            ]);
          }
          claw(flesh[1], [
            [1, 1],
            [0, 6],
            [-3, 8],
            [-2, 5],
            [-2, 2],
          ]);
          return;
        }
        if (!pose.startsWith('ollyPound') && (olly || pose === 'idle' || walk)) {
          const sign = pose === 'ollyClaw' && beat === 1 ? -1 : 1;
          for (let j = 0; j < 3; j++)
            poly(j === 1 ? skin : light, [
              add(hand, 1, j - 2),
              add(hand, 5 + j, sign * (j - 3)),
              add(hand, 7 + j, sign * (j - 2)),
              add(hand, 5 + j, sign * j),
              add(hand, 2, j + 1),
            ]);
        }
      }
      if (id !== 2 && id !== 7) {
        const end = toward(sh, elbow, id === 5 ? 0.98 : id === 3 ? 0.87 : id === 1 ? 0.85 : 0.58);
        limb(sh, end, 5, 4.7, [shirt, fold, dark]);
      }
      joint(sh, 4, id === 2 ? flesh[1] : shirt);
      if (id !== 2 && id !== 7) {
        const sleeve = id === 5 ? 0.98 : id === 3 ? 0.87 : id === 1 ? 0.85 : 0.58;
        upper(dark, [
          [sleeve - 0.15, -4],
          [sleeve - 0.1, 1],
          [sleeve - 0.17, 4],
          [sleeve - 0.22, 3],
          [sleeve - 0.16, 0],
        ]);
        upper(shirt, [
          [0.13, -4],
          [0.32, -3],
          [sleeve - 0.17, 0],
          [0.31, -1],
        ]);
        if (id === 1)
          upper('#a1b7c7', [
            [0.13, -4],
            [0.7, -3.5],
            [0.74, -2.2],
            [0.18, -2.5],
          ]);
      }
      if (id === 2) {
        upper(flesh[0], [
          [0.08, -3],
          [0.23, -4.5],
          [0.38, -3],
          [0.42, -1],
          [0.26, -2],
        ]);
        /**
         * 팔 방향에 맞춰 문양을 그린다.
         * @name tattoo
         * @memberof fighters
         * @static
         * @function
         * @param {string} fillColor - 도형 채우기 색상
         * @param {number[][]} vertices - 다각형 꼭짓점 목록
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        const tattoo = (fillColor, vertices) =>
          poly(
            fillColor,
            vertices.map(
              /**
               * 어깨와 팔꿈치 사이에 문양 좌표를 배치한다.
               * @name positionTattoo
               * @memberof fighters
               * @static
               * @function
               * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
               * @returns {number[]} 계산한 좌표 또는 자세 채널
               * @throws {Error} 직접 발생시키는 예외는 없다.
               */
              ([a, b]) => add(toward(sh, elbow, a), b, 0),
            ),
          );
        tattoo('#403d44', [
          [0.16, -3],
          [0.22, 2],
          [0.37, 3],
          [0.4, 0],
          [0.3, -1],
          [0.33, -4],
        ]);
        tattoo('#504449', [
          [0.47, -3],
          [0.4, 1],
          [0.48, 2],
          [0.58, 0],
          [0.65, -2],
          [0.74, -2],
          [0.7, -4],
        ]);
        for (let j = 0; j < 4; j++) {
          const p = toward(sh, elbow, 0.22 + j * 0.16);
          rect('#574a4e', p[0] - 2 + (j % 2), p[1], 3, 1);
        }
        const bandStart = toward(sh, elbow, 0.42),
          bandEnd = toward(sh, elbow, 0.58);
        limb(bandStart, bandEnd, 6, 5.8, ['#fff6eb', '#e8dbe0', '#b7a4b0']);
      }
      if (armed && id === 4 && pipeLength > 1) {
        const angle = jay ? (jay[near ? 8 : 5] * Math.PI) / 180 : pipeAngle;
        const tip = add(hand, pipeLength * Math.cos(angle), pipeLength * Math.sin(angle));
        if (jay && t > 0.16 && t < 0.59) {
          const i = near ? 6 : 3,
            rad = Math.PI / 180,
            trail = [];
          for (const delay of [0.09, 0.06, 0.03, 0]) {
            const prev = jayMotion(move, true, Math.max(0, t - delay));
            const x = sh[0] + 16 * Math.cos(prev[i] * rad) + 15 * Math.cos(prev[i + 1] * rad);
            const y = sh[1] + 16 * Math.sin(prev[i] * rad) + 15 * Math.sin(prev[i + 1] * rad);
            trail.push([x + 30 * Math.cos(prev[i + 2] * rad), y + 30 * Math.sin(prev[i + 2] * rad)]);
          }
          for (let j = 1; j < trail.length; j++)
            if (Math.hypot(trail[j][0] - trail[j - 1][0], trail[j][1] - trail[j - 1][1]) > 3)
              limb(trail[j - 1], trail[j], 0.55, 0.8, ['#afc6d8', '#8494af', '#657088']);
        }
        const butt = add(hand, -5 * Math.cos(angle), -5 * Math.sin(angle));
        limb(butt, tip, 2, 1.8, ['#e4eaf0', '#87919e', '#454451']);
      }
      if (near && armed && id === 4 && pipeLength > 1) {
        const angle = jay ? jay[8] * rad : pipeAngle;
        /**
         * 손을 원점으로 회전된 좌표를 구한다.
         * @name local
         * @memberof fighters
         * @static
         * @function
         * @param {number} a - 손 기준 가로 거리
         * @param {number} b - 손 기준 세로 거리
         * @returns {number[]} 계산한 좌표 또는 자세 채널
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        const local = (a, b) =>
          add(hand, a * Math.cos(angle) - b * Math.sin(angle), a * Math.sin(angle) + b * Math.cos(angle));
        /**
         * 손에 쥔 부분의 윤곽을 채운다.
         * @name grip
         * @memberof fighters
         * @static
         * @function
         * @param {string} fillColor - 도형 채우기 색상
         * @param {number[][]} points - 다각형의 꼭짓점 목록
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        const grip = (fillColor, points) =>
          poly(
            fillColor,
            points.map(
              /**
               * 손 주변 꼭짓점을 화면 좌표로 변환한다.
               * @name positionGrip
               * @memberof fighters
               * @static
               * @function
               * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
               * @returns {number[]} 계산한 좌표 또는 자세 채널
               * @throws {Error} 직접 발생시키는 예외는 없다.
               */
              ([a, b]) => local(a, b),
            ),
          );
        grip(ink, [
          [-4, -3],
          [2, -4],
          [4, -2],
          [4, 2],
          [1, 4],
          [-4, 3],
        ]);
        grip(skin, [
          [-3, -2],
          [2, -3],
          [3, -1],
          [2, 2],
          [-3, 2],
        ]);
        grip(light, [
          [0, -2],
          [2, -3],
          [3, -1],
          [1, 0],
        ]);
        return;
      }
      const [hx, hy] = hand;
      const wrap = id === 1 ? '#b8c7ce' : shadow;
      poly(ink, [
        [hx - 4, hy - 2],
        [hx - 2, hy - 5],
        [hx + 3, hy - 5],
        [hx + 5, hy - 2],
        [hx + 4, hy + 3],
        [hx - 2, hy + 4],
      ]);
      rect(near ? skin : shadow, hx - 3, hy - 3, 7, 5);
      rect(light, hx - 2, hy - 4, 5, 2);
      rect(wrap, hx - 3, hy + 1, 5, 2);
      if (id === 5) {
        limb(elbow, toward(elbow, hand, 0.71), 4.5, 3.2, [shirt, fold, dark]);
        limb(toward(elbow, hand, 0.7), hand, 3.4, 3.6, ['#756344', '#29272a', '#191922']);
        rect('#25252d', hx - 3, hy - 3, 7, 6);
        rect('#50505a', hx - 2, hy - 4, 5, 2);
        rect('#b99a60', hx - 3, hy + 1, 2, 2);
      }
      if (id === 1) {
        rect('#edefdf', hx - 3, hy, 7, 2);
        rect('#98abb9', hx - 2, hy + 2, 5, 1);
        rect('#fff1cf', hx - 1, hy - 4, 3, 1);
      }
      if (id === 3) {
        rect(light, hx + 3, hy - 3, 4, 1);
        rect(skin, hx + 3, hy - 1, 3, 1);
      }
    }
    arm(false, elbow2, fist2);
    /**
     * 몸통 각도에 맞게 상체 도형을 채운다.
     * @name torso
     * @memberof fighters
     * @static
     * @function
     * @param {string} fillColor - 도형 채우기 색상
     * @param {number[][]} vertices - 다각형 꼭짓점 목록
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    const torso = (fillColor, vertices) =>
      poly(
        fillColor,
        vertices.map(
          /**
           * 상체 기울기에 맞춰 꼭짓점을 이동한다.
           * @name positionTorso
           * @memberof fighters
           * @static
           * @function
           * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
           * @returns {number[]} 계산한 좌표 또는 자세 채널
           * @throws {Error} 직접 발생시키는 예외는 없다.
           */
          ([x, y]) => [
            chest[0] + x + (hips[0] - chest[0]) * Math.min(1, Math.max(0, y) / (hips[1] - chest[1])),
            chest[1] + y,
          ],
        ),
      );
    const height = hips[1] - chest[1],
      width = weight;
    torso(ink, [
      [-8 - width, -2],
      [3, -4],
      [11 + width, 0],
      [12 + width, 7],
      [7, height - 2],
      [6, height + 3],
      [-9, height + 3],
      [-11, height - 4],
      [-13 - width, 4],
    ]);
    torso(shirt, [
      [-8 - width, -1],
      [2, -3],
      [10 + width, 1],
      [10 + width, 7],
      [5, height - 1],
      [5, height + 1],
      [-8, height + 1],
      [-9, height - 4],
      [-11 - width, 4],
    ]);
    torso(fold, [
      [-10, 2],
      [-6, 5],
      [-5, 11],
      [0, 14],
      [-6, 12],
      [-6, 17],
      [2, 19],
      [-5, 19],
      [-7, height],
      [-9, height - 2],
    ]);
    torso(dark, [
      [8, 6],
      [9, 8],
      [5, 15],
      [3, 20],
      [1, 17],
      [4, 12],
    ]);
    if (id === 0) {
      torso('#97a7b4', [
        [-5, 0],
        [0, 1],
        [1, 7],
        [-4, 4],
      ]);
      torso('#3f4958', [
        [1, 2],
        [4, 2],
        [3, 6],
        [5, 15],
        [2, 19],
        [0, 15],
        [2, 6],
      ]);
      const flutter = atk ? -5 * strike : cycle;
      torso('#35445b', [
        [2, 3],
        [4, 4],
        [3, 7],
        [4 + flutter, 13],
        [2 + flutter, 20],
        [-1 + flutter, 16],
        [2, 7],
      ]);
      torso('#b3c1cf', [
        [4, 7],
        [9, 7],
        [8, 11],
        [6, 12],
        [4, 10],
      ]);
      torso('#e7e6df', [
        [5, 8],
        [8, 8],
        [8, 10],
        [6, 11],
        [5, 10],
      ]);
      torso('#55434a', [
        [-8, height],
        [5, height],
        [5, height + 2],
        [-8, height + 2],
      ]);
      torso('#d5c0a3', [
        [-1, height],
        [2, height],
        [2, height + 2],
        [-1, height + 2],
      ]);
    } else if (id === 1) {
      torso('#18273b', [
        [-5, -1],
        [2, 0],
        [6, -1],
        [4, 5],
        [0, 9],
      ]);
      torso('#adc9db', [
        [0, 8],
        [2, 8],
        [-1, height],
        [-2, height],
      ]);
      rect('#dfe9dd', chest[0] + 5, chest[1] + 6, 4, 2);
      torso('#e1e0ce', [
        [-10, 1],
        [-6, -1],
        [-3, 0],
        [-8, 3],
      ]);
      torso('#7190a4', [
        [-8, height - 2],
        [5, height - 2],
        [5, height],
        [-8, height],
      ]);
      torso('#88abc2', [
        [1, 11],
        [5, 10],
        [3, 12],
        [1, 13],
      ]);
    } else if (id === 2) {
      torso(skin, [
        [-7, -1],
        [-4, -3],
        [2, 0],
        [6, -3],
        [8, -1],
        [6, 4],
        [2, 7],
        [-2, 6],
      ]);
      torso('#b88460', [
        [-8, -1],
        [-5, -2],
        [-4, 2],
        [-2, 5],
        [-5, 5],
        [-7, 2],
      ]);
      torso('#e2ced7', [
        [-9, 0],
        [-6, -2],
        [-4, 3],
        [-6, 6],
      ]);
      torso(fold, [
        [-9, 8],
        [-4, 10],
        [4, 10],
        [10, 8],
        [6, 12],
        [-3, 12],
      ]);
      torso('#e3ccd6', [
        [-7, 13],
        [-2, 14],
        [5, 13],
        [2, 15],
        [-4, 15],
      ]);
      const swing = atk ? -5 * Math.max(0, strike) : walk ? 3 * cycle : air ? -3 : cycle;
      /**
       * 골반 중심으로 옷자락을 그린다.
       * @name cloth
       * @memberof fighters
       * @static
       * @function
       * @param {string} color - 표시 색상
       * @param {number[][]} points - 다각형의 꼭짓점 목록
       * @returns {void} 별도의 반환값 없음
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      const cloth = (color, points) =>
        poly(
          color,
          points.map(
            /**
             * 옷자락 좌표에 골반 위치를 더한다.
             * @name positionCloth
             * @memberof fighters
             * @static
             * @function
             * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
             * @returns {number[]} 계산한 좌표 또는 자세 채널
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            ([x, y]) => add(hips, x, y),
          ),
        );
      cloth('#514353', [
        [-10, -3],
        [9, -4],
        [12, 1],
        [14 + swing, 15],
        [8 + swing, 18],
        [3, 10],
        [-8 + swing, 17],
        [-15 + swing, 12],
      ]);
      cloth('#8c7382', [
        [-9, 0],
        [0, 1],
        [-3, 10],
        [-10 + swing, 15],
        [-13 + swing, 12],
      ]);
      cloth('#745c6a', [
        [4, 0],
        [10, 1],
        [12 + swing, 14],
        [8 + swing, 16],
        [3, 8],
      ]);
      cloth('#a68b99', [
        [-11, -3],
        [-6, -5],
        [7, -5],
        [11, -2],
        [10, 1],
        [1, 3],
        [-10, 2],
      ]);
      cloth('#614b5b', [
        [0, 0],
        [5, 0],
        [5 + swing, 15],
        [2 + swing, 19],
        [-1 + swing, 18],
      ]);
      cloth('#957b89', [
        [4, 0],
        [7, 1],
        [9 + swing, 11],
        [6 + swing, 13],
      ]);
      cloth('#503e4f', [
        [-3, -2],
        [2, -4],
        [6, -2],
        [4, 2],
        [0, 4],
        [-3, 2],
      ]);
      cloth('#b295a0', [
        [-2, -2],
        [2, -3],
        [4, -1],
        [1, 1],
      ]);
    } else if (id === 7) {
      const hem = walk ? 2 * cycle : olly ? -3 : 0;
      torso(ink, [
        [-11, 0],
        [-5, -4],
        [7, -3],
        [11, 1],
        [9, height - 7],
        [11, height + 5],
        [7, height + 8],
        [-2, height + 4],
        [-13 + hem, height + 7],
        [-11, height - 4],
      ]);
      torso('#ebe1dc', [
        [-3, -1],
        [5, -2],
        [6, 4],
        [4, height - 3],
        [6, height],
        [-5, height + 1],
        [-6, height - 2],
      ]);
      torso('#c8aeb0', [
        [-2, 6],
        [5, 4],
        [3, 7],
        [-1, 9],
        [-3, 8],
      ]);
      torso(fold, [
        [-11, 1],
        [-7, -3],
        [-3, -2],
        [-2, 5],
        [-4, height - 3],
        [-7, height + 4],
        [-12 + hem, height + 5],
        [-10, height - 6],
      ]);
      torso(shirt, [
        [-10, 2],
        [-7, -2],
        [-4, -1],
        [-4, 4],
        [-6, 12],
        [-9, 16],
      ]);
      torso(fold, [
        [5, -3],
        [10, 0],
        [11, 4],
        [8, 13],
        [9, height],
        [10, height + 4],
        [7, height + 5],
        [5, height + 2],
        [3, 13],
      ]);
      torso('#d8c1b2', [
        [-6, -3],
        [-3, -3],
        [0, 1],
        [-2, 5],
        [-3, 12],
        [-5, 13],
        [-4, 4],
      ]);
      torso('#e6d2bf', [
        [4, -3],
        [7, -3],
        [8, 0],
        [6, 4],
        [5, 12],
        [3, 15],
        [4, 3],
      ]);
      torso('#9c7a70', [
        [-11, height - 2],
        [-5, height - 4],
        [-7, height - 2],
        [-10, height],
      ]);
    } else if (bulky) {
      // The upper shirt spans both shoulder roots, with a raised trapezius and wide waist.
      /**
       * 체형에 맞춰 윗옷의 폭과 높이를 보정한다.
       * @name tailored
       * @memberof fighters
       * @static
       * @function
       * @param {string} color - 표시 색상
       * @param {number[][]} points - 다각형의 꼭짓점 목록
       * @returns {void} 별도의 반환값 없음
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      const tailored = (color, points) =>
        torso(
          color,
          points.map(
            /**
             * 재단선을 신체 비율에 맞게 축소한다.
             * @name scaleOutfit
             * @memberof fighters
             * @static
             * @function
             * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
             * @returns {number[]} 계산한 좌표 또는 자세 채널
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            ([x, y]) => [x * 0.805, y < 0 ? y * 0.78 : y],
          ),
        );
      tailored(ink, [
        [-30, 5],
        [-27, -1],
        [-18, -7],
        [-8, -11],
        [4, -10],
        [17, -7],
        [25, -3],
        [28, 3],
        [26, 13],
        [22, 21],
        [17, height],
        [14, height + 4],
        [-15, height + 4],
        [-19, height - 3],
        [-25, 17],
      ]);
      tailored(fold, [
        [-29, 5],
        [-26, 0],
        [-18, -6],
        [-7, -10],
        [4, -9],
        [17, -6],
        [25, -2],
        [27, 3],
        [25, 13],
        [20, 21],
        [16, height],
        [14, height + 2],
        [-14, height + 2],
        [-18, height - 3],
        [-24, 16],
      ]);
      tailored(shirt, [
        [-26, 2],
        [-17, -4],
        [-8, -7],
        [0, -6],
        [8, -7],
        [18, -4],
        [24, 0],
        [25, 5],
        [22, 11],
        [13, 15],
        [5, 13],
        [1, 9],
        [-6, 13],
        [-15, 14],
        [-23, 10],
      ]);
      tailored(dark, [
        [-22, 10],
        [-16, 14],
        [-7, 13],
        [0, 10],
        [-3, 14],
        [-13, 16],
        [-19, 14],
      ]);
      tailored(dark, [
        [5, 12],
        [12, 14],
        [23, 9],
        [20, 14],
        [13, 16],
        [7, 15],
      ]);
      tailored(skin, [
        [-8, -7],
        [8, -8],
        [7, -2],
        [3, 4],
        [-1, 0],
      ]);
      tailored('#fbf2e9', [
        [-13, -5],
        [-8, -8],
        [0, -1],
        [3, 4],
        [-5, 2],
        [-9, 5],
      ]);
      tailored('#f8f0e8', [
        [6, -5],
        [11, -8],
        [15, -5],
        [11, 2],
        [8, 1],
        [4, 5],
      ]);
      tailored(dark, [
        [2, 3],
        [4, 4],
        [5, 13],
        [4, height],
        [3, height],
        [3, 13],
      ]);
      for (let y = 7; y < height - 1; y += 6)
        tailored('#756e79', [
          [4, y],
          [6, y],
          [6, y + 1],
          [4, y + 1],
        ]);
      tailored('#e3d5d6', [
        [-15, 18],
        [-9, 19],
        [0, 16],
        [-4, 20],
        [-10, 21],
      ]);
      tailored(dark, [
        [-15, height - 6],
        [-8, height - 4],
        [2, height - 5],
        [-3, height - 2],
        [-12, height - 3],
      ]);
      tailored(pants, [
        [-15, height],
        [15, height - 1],
        [14, height + 3],
        [-14, height + 3],
      ]);
      tailored('#89776b', [
        [2, height],
        [7, height],
        [7, height + 2],
        [2, height + 2],
      ]);
    } else if (id === 5) {
      torso('#d2c8bc', [
        [-5, -2],
        [5, -2],
        [2, 14],
        [-1, 18],
        [-4, 5],
      ]);
      torso('#f3ebdf', [
        [-5, -2],
        [-1, 1],
        [2, -1],
        [0, 7],
      ]);
      torso('#33303d', [
        [0, 2],
        [2, 1],
        [2, 4],
        [1, 9],
        [-1, 12],
        [-1, 8],
      ]);
      torso('#50515c', [
        [-9, -1],
        [-6, -2],
        [-2, 9],
        [-5, 7],
        [-4, 10],
        [0, 17],
        [-7, 10],
      ]);
      torso('#484956', [
        [7, -2],
        [9, 1],
        [6, 6],
        [7, 7],
        [0, 17],
        [4, 6],
      ]);
      torso('#605e67', [
        [3, 15],
        [8, 13],
        [8, 15],
        [4, 16],
      ]);
      torso('#8f8072', [
        [0, 19],
        [2, 19],
        [2, 21],
        [0, 21],
      ]);
      torso('#111521', [
        [-8, height - 1],
        [6, height - 1],
        [7, height + 2],
        [-7, height + 2],
      ]);
    } else if (id === 4) {
      torso('#1a1923', [
        [-8, -2],
        [-2, 2],
        [0, 8],
        [3, 2],
        [7, 0],
        [3, 10],
        [0, 12],
      ]);
      torso('#79737a', [
        [0, 8],
        [2, 8],
        [2, height],
        [1, height],
      ]);
      torso('#484654', [
        [-7, 12],
        [-2, 15],
        [1, 15],
        [-3, 17],
      ]);
      torso('#5e5964', [
        [3, 12],
        [8, 9],
        [7, 11],
        [3, 14],
      ]);
      torso(dark, [
        [-8, height - 3],
        [5, height - 3],
        [5, height],
        [-8, height],
      ]);
      torso('#6b6971', [
        [1, 8],
        [3, 8],
        [3, 11],
        [1, 11],
      ]);
    } else {
      torso('#ad8a9e', [
        [-6, -2],
        [-2, -3],
        [5, 5],
        [1, 11],
        [0, 6],
      ]);
      torso('#352a45', [
        [6, -2],
        [9, 0],
        [0, 15],
        [-5, 20],
        [-6, 18],
      ]);
      torso('#201c29', [
        [-8, height - 4],
        [6, height - 3],
        [6, height],
        [-8, height],
      ]);
      const flap = atk ? -8 * strike : cycle * 2;
      torso('#272231', [
        [-3, height - 3],
        [1, height - 3],
        [-1 + flap, height + 9],
        [-5 + flap, height + 12],
      ]);
      torso('#a38493', [
        [-6, 6],
        [-4, 7],
        [-1, 11],
        [-2, 12],
      ]);
      torso('#8d7288', [
        [-9, height - 1],
        [-2, height + 1],
        [-4, height + 5],
        [-11, height + 4],
      ]);
    }
    const [xx, yy] = head;
    /**
     * 머리를 기준으로 얼굴 도형을 채운다.
     * @name paintHead
     * @memberof fighters
     * @static
     * @function
     * @param {string} fillColor - 도형 채우기 색상
     * @param {number[][]} vertices - 다각형 꼭짓점 목록
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
     */
    const paintHead = (fillColor, vertices) =>
      poly(
        fillColor,
        vertices.map(
          /**
           * 얼굴 좌표에 머리 위치를 더한다.
           * @name positionFace
           * @memberof fighters
           * @static
           * @function
           * @param {number[]} p - 기준 좌표
           * @returns {number[]} 계산한 좌표 또는 자세 채널
           * @throws {Error} 직접 발생시키는 예외는 없다.
           */
          (p) => add(head, ...p),
        ),
      );
    limb(add(head, 0, 4), add(chest, 1, 3), 3.5, 4, [skin, skin, shadow]);
    rect(shadow, xx - 3, yy + 5, 7, 7);
    rect(skin, xx + 1, yy + 6, 3, 5);
    paintHead(ink, [
      [-7, -7],
      [-3, -11],
      [4, -11],
      [8, -8],
      [8, -2],
      [10, 1],
      [8, 2],
      [7, 6],
      [4, 9],
      [-1, 8],
      [-6, 4],
      [-8, -2],
    ]);
    paintHead(skin, [
      [-6, -6],
      [-2, -9],
      [4, -9],
      [7, -6],
      [7, -1],
      [9, 1],
      [7, 2],
      [6, 6],
      [3, 8],
      [-1, 6],
      [-6, 3],
    ]);
    paintHead(light, [
      [1, -6],
      [6, -5],
      [6, -1],
      [8, 1],
      [6, 1],
      [5, 4],
      [2, 5],
      [0, 2],
    ]);
    paintHead(shadow, [
      [-5, -3],
      [-2, -2],
      [-3, 2],
      [1, 6],
      [5, 6],
      [3, 8],
      [-2, 6],
      [-5, 3],
    ]);
    rect('#673f42', xx + 5, yy + 4, 3, 1);
    const hair = [
      [
        [-8, 1],
        [-9, -6],
        [-7, -10],
        [-1, -13],
        [5, -12],
        [9, -9],
        [8, -4],
        [5, -1],
        [5, -6],
        [1, -2],
        [0, -5],
        [-4, 1],
        [-5, -2],
        [-6, 4],
      ],
      [
        [-7, 2],
        [-9, -5],
        [-11, -8],
        [-7, -9],
        [-8, -12],
        [-3, -11],
        [0, -15],
        [4, -13],
        [8, -13],
        [10, -10],
        [8, -7],
        [3, -6],
        [-2, -6],
        [-4, -2],
        [-5, 2],
      ],
      [
        [-8, 3],
        [-10, 0],
        [-9, -3],
        [-12, -5],
        [-9, -7],
        [-9, -11],
        [-4, -10],
        [-2, -14],
        [2, -12],
        [7, -13],
        [6, -10],
        [10, -9],
        [7, -6],
        [2, -6],
        [-2, -4],
        [-4, -1],
        [-5, 3],
      ],
      [
        [-8, 6],
        [-9, -5],
        [-6, -9],
        [5, -10],
        [8, -7],
        [4, -3],
        [0, -2],
        [-3, 3],
        [-4, 5],
        [-6, 2],
      ],
    ];
    if (bulky) {
      // Three-quarter face keeps the cheek scars readable from either facing.
      /**
       * 얼굴 비율에 맞게 이목구비를 그린다.
       * @name face
       * @memberof fighters
       * @static
       * @function
       * @param {string} color - 표시 색상
       * @param {number[][]} points - 다각형의 꼭짓점 목록
       * @returns {void} 별도의 반환값 없음
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      const face = (color, points) =>
        paintHead(
          color,
          points.map(
            /**
             * 이목구비 좌표를 얼굴 크기에 맞춘다.
             * @name scaleFeatures
             * @memberof fighters
             * @static
             * @function
             * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
             * @returns {number[]} 계산한 좌표 또는 자세 채널
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            ([x, y]) => [x * 0.86, y * 0.85],
          ),
        );
      face(ink, [
        [-12, -8],
        [-11, -13],
        [-7, -18],
        [-1, -20],
        [6, -19],
        [11, -16],
        [14, -10],
        [14, -2],
        [15, 1],
        [14, 4],
        [12, 9],
        [7, 12],
        [1, 12],
        [-4, 10],
        [-9, 7],
        [-11, 2],
      ]);
      face(skin, [
        [-11, -8],
        [-10, -13],
        [-6, -17],
        [0, -19],
        [6, -18],
        [10, -15],
        [13, -10],
        [13, -2],
        [14, 1],
        [13, 4],
        [11, 8],
        [7, 11],
        [1, 11],
        [-4, 9],
        [-8, 6],
        [-10, 2],
      ]);
      face(light, [
        [-10, -8],
        [-9, -13],
        [-5, -17],
        [0, -18],
        [6, -17],
        [10, -14],
        [12, -9],
        [8, -11],
        [3, -12],
        [-3, -11],
        [-7, -8],
        [-9, -4],
      ]);
      face(shadow, [
        [-9, -3],
        [-6, -6],
        [-3, -5],
        [0, -4],
        [-2, -1],
        [-4, 1],
        [-2, 6],
        [1, 9],
        [5, 10],
        [0, 10],
        [-6, 7],
        [-8, 3],
      ]);
      face('#533d42', [
        [-2, -5],
        [0, -6],
        [5, -4],
        [6, -2],
        [2, -3],
        [-1, -3],
      ]);
      face('#49373b', [
        [8, -4],
        [13, -6],
        [13, -4],
        [10, -2],
        [8, -2],
      ]);
      rect('#f6dfd0', xx + 1, yy - 2, 3, 1);
      rect(ink, xx + 3, yy - 2, 1, 1);
      rect('#f6dfd0', xx + 8, yy - 2, 3, 1);
      rect(ink, xx + 10, yy - 2, 1, 1);
      face('#efd0b9', [
        [6, -3],
        [8, -2],
        [9, 1],
        [11, 2],
        [9, 3],
        [6, 2],
      ]);
      rect('#805956', xx + 5, yy + 2, 2, 1);
      rect('#805956', xx + 8, yy + 2, 2, 1);
      face('#ad7771', [
        [2, 6],
        [5, 4],
        [8, 5],
        [11, 4],
        [10, 6],
        [7, 7],
        [4, 7],
      ]);
      rect('#614549', xx + 3, yy + 5, 6, 1);
      rect('#dfab9e', xx + 5, yy + 6, 3, 1);
      face('#a87570', [
        [-2, -8],
        [0, -7],
        [3, -2],
        [3, 0],
        [5, 4],
        [4, 4],
        [2, 1],
        [1, -3],
      ]);
      face('#ab7771', [
        [12, -8],
        [13, -8],
        [12, -4],
        [11, -1],
        [9, 4],
        [8, 4],
        [10, -2],
      ]);
    } else if (id === 7) {
      paintHead('#1c1924', [
        [-9, 2],
        [-11, -5],
        [-8, -11],
        [-4, -14],
        [3, -14],
        [8, -11],
        [10, -7],
        [9, -2],
        [7, -5],
        [3, -7],
        [-2, -6],
        [-5, 3],
        [-7, 6],
      ]);
      paintHead('#c6a6a3', [
        [-5, -8],
        [1, -10],
        [7, -9],
        [9, -7],
        [9, -5],
        [3, -7],
        [-5, -5],
      ]);
      paintHead('#dfc9bd', [
        [-3, -8],
        [2, -9],
        [6, -8],
        [2, -8],
        [-4, -6],
      ]);
      const whip =
        pose === 'ollyRush' || pose === 'ollyDash'
          ? -4
          : pose === 'ollyDive'
            ? -3
            : walk
              ? cycle * 1.6
              : olly
                ? Math.sin(t * Math.PI) * 2
                : cycle * 0.7;
      for (const [x, y, length] of [
        [-9, -9, 20],
        [-6, -12, 25],
        [-4, -9, 21],
        [-1, -12, 5],
        [5, -12, 4],
      ]) {
        const tip = x - 2 + whip;
        paintHead('#191722', [
          [x, y],
          [x + 3, y + 1],
          [x + 2, y + 6],
          [x + 3, y + 10],
          [tip + 2, y + length],
          [tip, y + length + 1],
          [tip - 1, y + length - 2],
          [x, y + 7],
          [x - 1, y + 3],
        ]);
        paintHead('#39313d', [
          [x, y + 1],
          [x + 2, y + 2],
          [x + 1, y + 6],
          [x, y + 7],
        ]);
      }
      paintHead('#322832', [
        [2, -4],
        [6, -5],
        [8, -4],
        [7, -3],
        [3, -3],
      ]);
      rect('#fff1da', xx + 4, yy - 2, 4, 1);
      rect(ink, xx + 6, yy - 2, 1, 2);
      rect('#71515a', xx + 5, yy, 1, 3);
      rect('#71515a', xx + 4, yy + 1, 3, 1);
      paintHead('#733f49', [
        [2, 4],
        [8, 3],
        [7, 6],
        [4, 6],
      ]);
      rect('#f5ddc7', xx + 4, yy + 4, 3, 1);
    } else {
      paintHead(
        '#171923',
        id === 5
          ? [
              [-8, 4],
              [-9, -4],
              [-12, -7],
              [-9, -8],
              [-11, -12],
              [-7, -11],
              [-8, -15],
              [-2, -13],
              [2, -15],
              [7, -13],
              [10, -10],
              [10, -7],
              [6, -5],
              [3, -7],
              [-2, -6],
              [-3, 0],
              [-5, -1],
              [-6, 4],
            ]
          : hair[id === 4 ? 0 : id],
      );
      paintHead(id === 1 ? '#3b4e60' : '#393843', [
        [-7, -8],
        [-2, -11],
        [4, -10],
        [1, -9],
        [-3, -9],
        [-6, -6],
      ]);
      rect(ink, xx + 3, yy - 3, 4, 1);
      rect('#faf1df', xx + 4, yy - 1, 3, 1);
      rect(ink, xx + 6, yy - 1, 1, 2);
    }
    if (id === 5) {
      paintHead('#333944', [
        [-9, -10],
        [-7, -12],
        [-2, -10],
        [4, -12],
        [8, -10],
        [2, -9],
        [-4, -8],
      ]);
      rect('#764544', xx + 4, yy + 3, 1, 4);
      rect('#b77e71', xx + 5, yy + 5, 1, 2);
      if (empowered) {
        rect('#73408d', xx + 3, yy - 2, 5, 2);
        rect('#cf7dff', xx + 4, yy - 2, 4, 2);
        rect('#fff1ff', xx + 6, yy - 2, 2, 1);
      }
    }
    if (awake && id === 0) {
      rect('#29262f', xx + 2, yy - 3, 6, 1);
      rect('#080b12', xx + 2, yy - 2, 6, 3);
      rect('#fffcf2', xx + 5, yy - 2, 2, 2);
    }
    if (id === 2) {
      paintHead('#353039', [
        [-4, 2],
        [-1, 4],
        [2, 6],
        [6, 4],
        [6, 6],
        [3, 8],
        [-1, 7],
        [-4, 5],
      ]);
      rect('#b19678', xx - 5, yy + 1, 1, 2);
    }
    if (id === 3) {
      paintHead(ink, [
        [-9, -6],
        [-7, -11],
        [-1, -13],
        [5, -12],
        [8, -8],
        [15, -7],
        [14, -5],
        [-8, -5],
      ]);
      paintHead('#444455', [
        [-7, -8],
        [-4, -11],
        [1, -12],
        [5, -10],
        [6, -8],
      ]);
      rect('#aaa6b1', xx - 6, yy - 7, 18, 1);
      rect('#141a27', xx - 4, yy - 3, 13, 3);
      rect('#1d2535', xx + 2, yy - 1, 6, 3);
      rect('#98c5ca', xx + 4, yy - 2, 3, 1);
    }
    if (id === 4) {
      paintHead('#8c735f', [
        [-9, 2],
        [-9, -7],
        [-5, -12],
        [2, -14],
        [8, -12],
        [11, -7],
        [10, 0],
        [6, 4],
        [1, 2],
        [-4, 0],
        [-6, 4],
      ]);
      paintHead('#e4c69a', [
        [-8, -2],
        [-7, -7],
        [-3, -11],
        [3, -12],
        [8, -10],
        [10, -6],
        [9, 0],
        [6, 2],
        [0, -1],
        [-5, -3],
        [-7, 1],
      ]);
      paintHead('#fff2cf', [
        [-6, -7],
        [-1, -11],
        [4, -11],
        [0, -8],
        [3, -5],
        [7, -1],
        [1, -4],
        [-2, -7],
        [-5, -5],
      ]);
    }
    for (const anchor of [...(helmet ? [head] : []), ...(fitting ? [shell] : [])]) {
      /**
       * 머리 장비의 방향과 부착점을 반영해 채운다.
       * @name paintHeadgear
       * @memberof fighters
       * @static
       * @function
       * @param {string} fillColor - 도형 채우기 색상
       * @param {number[][]} vertices - 다각형 꼭짓점 목록
       * @returns {void} 별도의 반환값 없음
       * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
       */
      const paintHeadgear = (fillColor, vertices) =>
        poly(
          fillColor,
          vertices.map(
            /**
             * 장비 기준점에 따라 좌우 좌표를 반전한다.
             * @name mirrorEquipment
             * @memberof fighters
             * @static
             * @function
             * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
             * @returns {number[]} 계산한 좌표 또는 자세 채널
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            ([x, y]) => add(anchor, anchor === shell ? -x : x, y),
          ),
        );
      paintHeadgear('#161925', [
        [-11, -6],
        [-7, -13],
        [2, -15],
        [9, -11],
        [13, -4],
        [12, 6],
        [7, 10],
        [-4, 9],
        [-10, 4],
      ]);
      paintHeadgear('#7f424e', [
        [-9, -5],
        [-6, -11],
        [1, -13],
        [7, -10],
        [10, -6],
        [5, -5],
        [-3, -6],
      ]);
      paintHeadgear('#464f62', [
        [-4, -4],
        [11, -5],
        [10, 1],
        [4, 4],
        [-3, 2],
      ]);
      paintHeadgear('#c6cbd3', [
        [0, -3],
        [9, -4],
        [6, -2],
        [1, -1],
      ]);
    }
    arm(true, elbow1, fist1);
    return canvas;
  }
  /**
   * 캐시에서 자세에 맞는 그림을 구해 시선 방향과 회전을 적용한다.
   * @name drawFighter
   * @memberof fighters
   * @static
   * @function
   * @param {CanvasRenderingContext2D} context2D - 게임 화면의 2D 컨텍스트
   * @param {number} id - 파이터 명단의 0 기반 번호
   * @param {number} x - 가로 위치 또는 변위(픽셀)
   * @param {number} y - 세로 위치 또는 변위(픽셀)
   * @param {number} facing - 바라보는 방향 부호
   * @param {string} [pose='idle'] - 동작 식별자
   * @param {number} [t=0] - 동작 시각 또는 정규화한 진행률
   * @param {number} [move=0] - 기술 번호
   * @param {Object} [options={}] - 장비와 자세 및 피격 연출 설정
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
   */
  window.drawFighter = function (
    context2D,
    id,
    x,
    y,
    facing,
    pose = 'idle',
    t = 0,
    move = 0,
    options = {},
  ) {
    const style =
      Number.isInteger(options.style) && options.style >= 0 && options.style < palettes.length
        ? options.style
        : id;
    const awake = !!options.awake && id === 0;
    const frames = pose.startsWith('olly')
      ? 24
      : fallTracks[pose]
        ? 30
        : [
              'attack',
              'throw',
              'fitHelmet',
              'drawPipes',
              'kimSlam',
              'kwonLift',
              'kwonBox',
              'kwonDash',
              'kwonAirHit',
              'kwonCaptive',
            ].includes(pose)
          ? 24
          : 12;
    const frame = Math.max(0, Math.min(frames - 1, Math.floor((Number.isFinite(t) ? t : 0) * frames)));
    const liftFrame = id === 2 && pose === 'idle' ? Math.round((options.stanceLift ?? 1) * 16) : 16;
    const key = [
      liftFrame,
      id,
      pose,
      frame,
      move,
      style,
      awake,
      !!options.armed,
      !!options.helmet,
      options.from ?? -1,
      options.exitFrame ?? 0,
      options.reach ?? 32,
      options.hook ?? 0,
      !!options.empowered,
      options.reaction || '',
      options.beat ?? 0,
      !!options.runner,
    ].join(':');
    if (!sprites.has(key))
      sprites.set(
        key,
        sprite(
          id,
          pose,
          frame / (frames - 1),
          move,
          style,
          awake,
          options.armed,
          options.helmet,
          options.from ?? -1,
          options.exitFrame ?? 0,
          options.reach ?? 32,
          options.hook ?? 0,
          !!options.empowered,
          options.reaction,
          liftFrame / 16,
          options.beat ?? 0,
          !!options.runner,
        ),
      );
    context2D.save();
    context2D.imageSmoothingEnabled = false;
    context2D.translate(Math.round(x), Math.round(y));
    context2D.scale(facing < 0 ? -1 : 1, 1);
    if (pose === 'kimSlam') {
      const phase = frame / (frames - 1),
        [gx, gy] = samplePose(slamKeys, phase).slice(3);
      const [rotation, drop] = samplePose(slamRoll, phase);
      context2D.translate(gx, gy + drop);
      context2D.rotate(rotation);
      context2D.translate(-gx, -gy);
    } else if (options.headPivot) {
      context2D.translate(0, -72);
      context2D.rotate(options.tilt || 0);
      context2D.translate(0, 72);
    } else if (!fallTracks[pose] && Number.isFinite(options.tilt) && options.tilt !== 0) {
      const a = options.tilt;
      // Displace the pivot with the torso so a horizontal fall rests on the floor.
      context2D.translate(0, -39 * Math.abs(Math.cos(a)) - 7 * Math.abs(Math.sin(a)));
      context2D.rotate(a);
      context2D.translate(0, 39);
    } else if (pose === 'throw') {
      context2D.translate(0, -39);
      context2D.rotate(-1.5);
      context2D.translate(0, 39);
    }
    if (pose === 'attack' && style === 2 && move === 2)
      context2D.translate(0, -Math.round(12 * Math.sin((frame / (frames - 1)) * Math.PI)));
    if (id === 6 && options.redAura) {
      const tick = performance.now() / 1000;
      context2D.save();
      for (let i = 0; i < 12; i++) {
        const u = (tick * 0.83 + i * 0.316) % 1,
          side = i % 2 ? 1 : -1;
        const px = side * (22 + 4 * Math.sin(u * 4 + i)),
          py = -9 - u * 79;
        context2D.globalAlpha = 0.36 * Math.sin(Math.PI * u);
        context2D.fillStyle = i % 3 ? '#d34b48' : '#ff9c79';
        context2D.fillRect(Math.round(px), Math.round(py), i % 3 ? 2 : 1, 3 + Math.round(6 * u));
      }
      context2D.restore();
    }
    if (pose === 'ollyDash') {
      for (const [offset, alpha] of [
        [20, 0.14],
        [10, 0.24],
      ]) {
        context2D.save();
        context2D.globalAlpha *= alpha * (1 - t);
        context2D.drawImage(sprites.get(key), -66 - offset, -102);
        context2D.restore();
      }
    }
    context2D.drawImage(sprites.get(key), -66, id === 6 ? -120 : options.armed ? -129 : -102);
    context2D.restore();
  };
})();
