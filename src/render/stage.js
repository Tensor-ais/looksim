/**
 * 밤 거리 배경.
 * @namespace stage
 */
// Hand-built stage at native arcade resolution; cache the masonry and lighting.
/**
 * 거리 배경을 캐시하는 렌더러를 만든다.
 * @name createStageRenderer
 * @memberof stage
 * @static
 * @function
 * @returns {Function} 좌표와 상태를 받아 그리는 함수
 * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
 */
window.drawStage = (() => {
  let backdrop;
  /**
   * 밤 거리의 건물과 간판을 별도 캔버스에 그린다.
   * @name build
   * @memberof stage
   * @static
   * @function
   * @returns {HTMLCanvasElement} 완성한 그림을 담은 캔버스
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function build() {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 300;
    const backgroundContext = canvas.getContext('2d');
    let seed = 41067;
    /**
     * 같은 거리 배치가 나오도록 시드 기반 정수를 계산한다.
     * @name rand
     * @memberof stage
     * @static
     * @function
     * @param {number} n - 순서 또는 계산 기준값
     * @returns {number} 계산한 수치
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function rand(n) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor((seed / 4294967296) * n);
    }
    /**
     * 건물과 도로의 사각형 영역을 채운다.
     * @name rect
     * @memberof stage
     * @static
     * @function
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @param {number} y - 세로 위치 또는 변위(픽셀)
     * @param {number} width - 가로 폭(픽셀)
     * @param {number} height - 세로 길이(픽셀)
     * @param {string} fillColor - 채우거나 그릴 색상
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function rect(x, y, width, height, fillColor) {
      backgroundContext.fillStyle = fillColor;
      backgroundContext.fillRect(x | 0, y | 0, width | 0, height | 0);
    }
    /**
     * 배경의 두 지점을 선으로 잇는다.
     * @name line
     * @memberof stage
     * @static
     * @function
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @param {number} y - 세로 위치 또는 변위(픽셀)
     * @param {number} x2 - 끝점의 가로 좌표
     * @param {number} y2 - 끝점의 세로 좌표
     * @param {string} fillColor - 채우거나 그릴 색상
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function line(x, y, x2, y2, fillColor) {
      const steps = Math.max(Math.abs(x2 - x), Math.abs(y2 - y), 1);
      for (let i = 0; i <= steps; i++)
        rect(x + ((x2 - x) * i) / steps, y + ((y2 - y) * i) / steps, 1, 1, fillColor);
    }
    /**
     * 거리 장식의 다각형을 채운다.
     * @name poly
     * @memberof stage
     * @static
     * @function
     * @param {number[][]} points - 다각형의 꼭짓점 목록
     * @param {string} fillColor - 채우거나 그릴 색상
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function poly(points, fillColor) {
      backgroundContext.fillStyle = fillColor;
      backgroundContext.beginPath();
      points.forEach(
        /**
         * 외곽선의 시작점과 다음 점을 잇는다.
         * @name connectVertex
         * @memberof stage
         * @static
         * @function
         * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
         * @param {number} i - 처리 중인 항목의 순서
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        ([x, y], i) => (i ? backgroundContext.lineTo(x, y) : backgroundContext.moveTo(x, y)),
      );
      backgroundContext.closePath();
      backgroundContext.fill();
    }
    /**
     * 간판 문자를 정렬하고 굵기를 반영한다.
     * @name words
     * @memberof stage
     * @static
     * @function
     * @param {string} s - 그릴 문자열
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @param {number} y - 세로 위치 또는 변위(픽셀)
     * @param {number} size - 글자 크기
     * @param {string} color - 표시 색상
     * @param {string} [align='left'] - 가로 정렬 방향
     * @param {number} [weight=900] - 문자 굵기
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function words(s, x, y, size, color, align = 'left', weight = 900) {
      backgroundContext.font = weight + ' ' + size + 'px system-ui,sans-serif';
      backgroundContext.textAlign = align;
      backgroundContext.fillStyle = color;
      backgroundContext.fillText(s, x, y);
    }
    /**
     * 늘어진 전선의 경로를 그린다.
     * @name cable
     * @memberof stage
     * @static
     * @function
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @param {number} y - 세로 위치 또는 변위(픽셀)
     * @param {number} endX - 전선 끝의 가로 좌표
     * @param {number} endY - 전선 끝의 세로 좌표
     * @param {number} slack - 전선이 처지는 정도
     * @param {string} color - 표시 색상
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function cable(x, y, endX, endY, slack, color) {
      for (let i = x; i <= endX; i++) {
        const p = (i - x) / (endX - x);
        rect(i, y + (endY - y) * p + 4 * p * (1 - p) * slack, 1, 1, color);
      }
    }
    const sky = backgroundContext.createLinearGradient(0, 0, 0, 220);
    sky.addColorStop(0, '#10192d');
    sky.addColorStop(0.54, '#53495b');
    sky.addColorStop(1, '#b26565');
    rect(0, 0, 640, 240, sky);
    // Cloud banks and distant warm windows behind the sloped service alley.
    for (let i = 0; i < 88; i++)
      rect(rand(640), 12 + rand(98), 6 + rand(51), 1 + rand(3), 'rgba(120,130,151,.08)');
    for (let layer = 0; layer < 3; layer++) {
      let x = -8;
      while (x < 640) {
        const w = 13 + rand(31),
          y = 68 + layer * 19 + rand(39);
        rect(x, y, w, 194 - y, ['#434356', '#373b4c', '#2c3545'][layer]);
        rect(x + 2, y - 3, w - 9, 3, '#464654');
        if (rand(4) === 0) {
          rect(x + w / 2, y - 16, 1, 16, '#494655');
          rect(x + w / 2 - 3, y - 12, 7, 1, '#494655');
        }
        for (let j = x + 3; j < x + w - 2; j += 5)
          for (let k = y + 5; k < 195; k += 7)
            if (rand(5) < 2) rect(j, k, 2, 2, ['#74616a', '#ac8173', '#536875'][rand(3)]);
        x += w + 2;
      }
    }
    rect(0, 201, 640, 99, '#292b38');
    // Receding side walls towards a lit junction.
    poly(
      [
        [164, 52],
        [293, 137],
        [293, 203],
        [161, 236],
      ],
      '#35343f',
    );
    poly(
      [
        [439, 72],
        [359, 142],
        [359, 202],
        [439, 223],
      ],
      '#343a47',
    );
    for (let i = 0; i < 5; i++) {
      const x = 193 + i * 21;
      line(x, 74 + i * 14, x, 229 - i * 5, '#222b39');
      line(163, 93 + i * 20, 293, 154 + i * 10, '#574b54');
      const r = 427 - i * 14;
      rect(r, 110 + i * 8, 5, 37 - i * 5, '#232b36');
    }
    rect(299, 171, 44, 32, '#65505a');
    rect(305, 176, 30, 22, '#d08d77');
    rect(311, 179, 7, 19, '#59505a');
    rect(321, 179, 9, 19, '#846369');
    for (let i = 0; i < 6; i++) rect(287 - i * 2, 202 + i * 2, 67 + i * 3, 1, '#71616a');
    // Left building: old tile, ribbon windows, air conditioners, closed ramen shop.
    rect(0, 0, 165, 226, '#34313c');
    rect(0, 0, 157, 221, '#49404a');
    for (let row = 0; row < 29; row++)
      for (let x = -(row % 2) * 9; x < 157; x += 18)
        rect(x, row * 8, 17, 7, ['#483d47', '#4d4149', '#493e47', '#4a404a'][rand(4)]);
    for (let x = 4; x < 150; x += 37) {
      rect(x, 10, 29, 41, '#252a39');
      rect(x + 2, 12, 25, 36, '#35404b');
      rect(x + 4, 14, 9, 31, '#47535c');
      rect(x + 15, 13, 9, 32, '#394956');
      rect(x + 14, 12, 2, 35, '#262d3a');
      rect(x - 2, 49, 33, 3, '#6a5255');
    }
    /**
     * 외벽의 실외기를 그린다.
     * @name ac
     * @memberof stage
     * @static
     * @function
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @param {number} y - 세로 위치 또는 변위(픽셀)
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function ac(x, y) {
      rect(x + 1, y + 3, 28, 15, '#262a36');
      rect(x, y, 27, 15, '#817174');
      rect(x + 2, y + 2, 22, 11, '#5f5a63');
      for (let j = 0; j < 5; j++) rect(x + 3, y + 3 + j * 2, 13, 1, '#383e4c');
      rect(x + 19, y + 4, 3, 6, '#9a8180');
      rect(x + 24, y + 3, 1, 11, '#ac9186');
      rect(x + 23, y + 15, 2, 13, '#716570');
    }
    ac(70, 56);
    ac(107, 59);
    rect(0, 89, 157, 34, '#241f2c');
    rect(0, 91, 154, 27, '#9e3c45');
    rect(0, 92, 154, 2, '#e77c6d');
    rect(0, 115, 154, 2, '#612b39');
    words('한밤 분식', 74, 111, 18, '#ffd8a2', 'center');
    rect(5, 97, 2, 14, '#db825b');
    rect(146, 97, 2, 14, '#db825b');
    poly(
      [
        [0, 123],
        [157, 123],
        [171, 138],
        [0, 138],
      ],
      '#904958',
    );
    for (let x = -12; x < 155; x += 22)
      poly(
        [
          [x, 123],
          [x + 11, 123],
          [x + 20, 138],
          [x + 7, 138],
        ],
        '#c0756f',
      );
    rect(0, 138, 170, 5, '#633945');
    rect(0, 143, 153, 76, '#302c38');
    rect(2, 146, 95, 67, '#514854');
    for (let y = 147; y < 212; y += 4) {
      rect(3, y, 93, 1, '#77606a');
      rect(3, y + 1, 93, 1, '#3e3c49');
    }
    rect(101, 147, 42, 64, '#9b645c');
    rect(105, 150, 34, 59, '#403e47');
    rect(109, 153, 26, 31, '#ac766a');
    rect(110, 155, 7, 29, '#d19a78');
    rect(121, 154, 1, 31, '#5b4a50');
    rect(106, 191, 4, 2, '#cfac89');
    rect(0, 218, 159, 4, '#70585b');
    rect(0, 222, 161, 5, '#383440');
    // Projecting alley lights and storefront opposite.
    /**
     * 간판 틀과 세로 글자를 그린다.
     * @name sign
     * @memberof stage
     * @static
     * @function
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @param {number} y - 세로 위치 또는 변위(픽셀)
     * @param {number} width - 가로 폭(픽셀)
     * @param {number} height - 세로 길이(픽셀)
     * @param {string} body - 간판 바탕색
     * @param {string} edge - 간판 테두리 색
     * @param {string[]} chars - 간판에 쓸 글자 목록
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function sign(x, y, width, height, body, edge, chars) {
      rect(x + width / 2, y - 5, 2, 7, '#272b37');
      rect(x + 2, y + 3, width, height, '#242b36');
      rect(x, y, width, height, edge);
      rect(x + 2, y + 2, width - 4, height - 4, body);
      chars.forEach(
        /**
         * 간판에서 각 글자의 세로 위치를 정한다.
         * @name drawSignCharacter
         * @memberof stage
         * @static
         * @function
         * @param {string} s - 그릴 문자열
         * @param {number} i - 처리 중인 항목의 순서
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
         */
        (s, i) =>
          words(
            s,
            x + width / 2,
            y + 4 + ((i + 0.86) * (height - 9)) / chars.length,
            Math.min(width - 5, (height - 8) / chars.length),
            edge,
            'center',
          ),
      );
    }
    sign(173, 81, 20, 56, '#693443', '#e79879', ['만', '화', '방']);
    sign(211, 125, 13, 33, '#3b5960', '#90ada2', ['여', '관']);
    rect(441, 0, 199, 223, '#343642');
    rect(448, 0, 192, 79, '#45434e');
    for (let x = 456; x < 640; x += 40) {
      rect(x, 10, 35, 47, '#252c39');
      rect(x + 2, 12, 30, 42, '#43505a');
      rect(x + 3, 14, 27, 13, '#59616a');
      rect(x + 16, 13, 2, 41, '#303744');
      rect(x - 2, 56, 38, 3, '#76656a');
    }
    rect(441, 72, 199, 9, '#655961');
    rect(444, 81, 196, 39, '#1e343d');
    rect(447, 82, 193, 2, '#539491');
    rect(446, 117, 194, 2, '#4f8686');
    words('청춘 오락실', 545, 108, 23, '#9cd6bf', 'center');
    rect(450, 124, 190, 89, '#28313c');
    for (let x = 457; x < 640; x += 33) {
      rect(x, 127, 29, 73, '#41545a');
      rect(x + 2, 129, 25, 66, '#31434b');
      rect(x + 4, 131, 22, 2, '#78908a');
      rect(x + 3, 139, 5, 35, '#435c61');
      rect(x + 4, 185, 20, 8, '#263541');
    }
    // Side-on arcade cabinets visible through glass.
    for (let x = 470; x < 620; x += 41) {
      poly(
        [
          [x, 161],
          [x + 13, 161],
          [x + 15, 174],
          [x + 20, 176],
          [x + 19, 196],
          [x, 196],
        ],
        '#222a36',
      );
      rect(x + 2, 163, 10, 2, '#aa666f');
      rect(x + 3, 167, 8, 6, '#799992');
      rect(x + 3, 169, 3, 2, '#bba67b');
      rect(x + 2, 177, 16, 2, '#735569');
    }
    rect(442, 212, 198, 5, '#66636a');
    rect(439, 217, 201, 5, '#343844');
    sign(416, 67, 23, 69, '#235259', '#87d2bd', ['게', '임']);
    sign(383, 125, 13, 31, '#774850', '#d59d7f', ['포', '차']);
    // Street furniture, poster layers, drains, bollards.
    /**
     * 거리의 상자를 그린다.
     * @name crate
     * @memberof stage
     * @static
     * @function
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @param {number} y - 세로 위치 또는 변위(픽셀)
     * @param {string} fillColor - 채우거나 그릴 색상
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function crate(x, y, fillColor) {
      rect(x, y, 23, 12, '#222a34');
      rect(x + 1, y + 1, 21, 9, fillColor);
      for (let i = 0; i < 4; i++) rect(x + 3 + i * 5, y + 3, 2, 5, '#373640');
      rect(x, y + 10, 23, 1, '#7e605d');
    }
    crate(149, 213, '#78595d');
    crate(145, 201, '#755251');
    crate(173, 214, '#5f555c');
    for (let i = 0; i < 6; i++) {
      const x = 228 + rand(33),
        y = 157 + rand(29);
      rect(x, y, 4 + rand(4), 9, ['#9c766c', '#928384', '#648081'][rand(3)]);
      rect(x + 1, y + 3, 3, 1, '#5e5056');
    }
    rect(393, 148, 2, 64, '#3a3e48');
    rect(385, 147, 13, 2, '#81948d');
    rect(385, 149, 7, 1, '#cfcbab');
    for (let i = 0; i < 2; i++) {
      const x = 405 + i * 26;
      rect(x, 202, 4, 15, '#464b54');
      rect(x, 205, 4, 3, '#b29a79');
      rect(x - 1, 216, 6, 2, '#282e38');
    }
    // Parallel cables and their ceramic insulators.
    rect(199, 37, 4, 177, '#262b37');
    rect(200, 38, 1, 173, '#57505a');
    rect(191, 48, 23, 3, '#34323e');
    for (let j = 0; j < 3; j++) {
      rect(191 + j * 8, 44, 3, 4, '#77717a');
      cable(-12, j * 8, 192 + j * 8, 45, 12 + j * 2, '#232633');
      cable(193 + j * 8, 45, 640, 3 + j * 12, 33 + j * 7, '#242937');
    }
    cable(0, 48, 398, 118, 24, '#33333f');
    cable(202, 60, 640, 29, 37, '#353541');
    // Wet asphalt perspective; the fighting line sits inside the glossy near surface.
    poly(
      [
        [0, 227],
        [295, 203],
        [352, 203],
        [640, 222],
        [640, 300],
        [0, 300],
      ],
      '#3a3945',
    );
    poly(
      [
        [0, 232],
        [294, 204],
        [296, 204],
        [0, 236],
      ],
      '#66525a',
    );
    poly(
      [
        [352, 203],
        [640, 226],
        [640, 229],
      ],
      '#53525b',
    );
    for (let i = 0; i < 1500; i++) {
      const y = 204 + rand(96),
        x = rand(640),
        p = (y - 203) / 97;
      if (y < 225 && Math.abs(x - 321) > (y - 201) * 16) continue;
      const left = Math.abs(x - (275 - 2.2 * (y - 203))) < 20 + p * 86,
        right = Math.abs(x - (382 + 2.1 * (y - 203))) < 19 + p * 85;
      const colors = left
        ? ['#83545f', '#684951', '#a76967', '#50414d']
        : right
          ? ['#53696b', '#4e6268', '#758b83', '#424e59']
          : ['#45424e', '#514851', '#343743', '#685761'];
      rect(x, y, 1 + rand(3 + Math.floor(p * 10)), 1, colors[rand(4)]);
    }
    for (let x = 18; x < 620; x += 145) {
      line(x, 285, x + 18, 282, '#272e39');
      line(x + 18, 282, x + 38, 282, '#272e39');
    }
    rect(21, 247, 48, 4, '#242b36');
    for (let x = 24; x < 66; x += 5) rect(x, 247, 2, 3, '#65606a');
    return canvas;
  }
  /**
   * 캐시된 밤 거리에 시간에 따른 효과를 추가한다.
   * @name drawStage
   * @memberof stage
   * @static
   * @function
   * @param {CanvasRenderingContext2D} ctx - 게임 화면의 2D 컨텍스트
   * @param {number} [timeSeconds=0] - 배경 연출 시간(초)
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
   */
  return function drawStage(ctx, timeSeconds = 0) {
    if (!backdrop) backdrop = build();
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(backdrop, 0, 0);
    const tick = Math.floor(timeSeconds * 14);
    // A sparse drifting shower and small concentric puddle ripples.
    ctx.fillStyle = 'rgba(169,185,194,.22)';
    for (let i = 0; i < 43; i++) {
      const y = (i * 83 + tick * (4 + (i % 3))) % 303,
        x = (((i * 89 - Math.floor(y / 4)) % 640) + 640) % 640;
      ctx.fillRect(x, y, 1, 3);
      ctx.fillRect(x - 1, y + 3, 1, 2);
    }
    for (let i = 0; i < 6; i++) {
      const phase = (tick + i * 11) % 27;
      if (phase > 8) continue;
      ctx.fillStyle = 'rgba(156,163,166,' + (9 - phase) * 0.027 + ')';
      const x = 52 + i * 109,
        y = 243 + ((i * 13) % 48);
      ctx.fillRect(x - phase, y, phase + 1, 1);
      ctx.fillRect(x + 3, y + 1, phase, 1);
    }
    if (tick % 91 === 12 || tick % 91 === 15) {
      ctx.fillStyle = 'rgba(13,24,34,.4)';
      ctx.fillRect(416, 67, 23, 69);
    }
    ctx.restore();
  };
})();
