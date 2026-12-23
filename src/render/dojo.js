/**
 * 훈련장 배경.
 * @namespace dojo
 */
// Sunlit, converted factory boxing club. Scenery uses one native-resolution cache.
/**
 * 훈련장 배경 캐시를 소유하는 그리기 함수를 만든다.
 * @name createDojoRenderer
 * @memberof dojo
 * @static
 * @function
 * @returns {Function} 좌표와 상태를 받아 그리는 함수
 * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
 */
const drawDojo = (() => {
  let scene;
  /**
   * 훈련장 시설을 별도 캔버스에 미리 그린다.
   * @name paintGym
   * @memberof dojo
   * @static
   * @function
   * @returns {HTMLCanvasElement} 완성한 그림을 담은 캔버스
   * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
   */
  function paintGym() {
    const surface = document.createElement('canvas');
    surface.width = 640;
    surface.height = 300;
    const gymContext = surface.getContext('2d');
    let seed = 1957;
    /**
     * 고정 시드에서 지정 범위의 정수를 뽑는다.
     * @name rand
     * @memberof dojo
     * @static
     * @function
     * @param {number} n - 순서 또는 계산 기준값
     * @returns {number} 계산한 수치
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    const rand = (n) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor((seed * n) / 4294967296);
    };
    /**
     * 훈련장 벽과 기구의 직사각형을 채운다.
     * @name box
     * @memberof dojo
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
    const box = (x, y, width, height, fillColor) => {
      gymContext.fillStyle = fillColor;
      gymContext.fillRect(x | 0, y | 0, width | 0, height | 0);
    };
    /**
     * 지정한 굵기로 두 지점을 연결한다.
     * @name line
     * @memberof dojo
     * @static
     * @function
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @param {number} y - 세로 위치 또는 변위(픽셀)
     * @param {number} ex - 끝점의 가로 좌표
     * @param {number} ey - 끝점의 세로 좌표
     * @param {string} fillColor - 채우거나 그릴 색상
     * @param {number} [width=1] - 선 굵기
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function line(x, y, ex, ey, fillColor, width = 1) {
      const steps = Math.max(Math.abs(ex - x), Math.abs(ey - y), 1);
      for (let i = 0; i <= steps; i++)
        box(x + ((ex - x) * i) / steps, y + ((ey - y) * i) / steps, width, width, fillColor);
    }
    /**
     * 시설의 다각형을 닫아 채운다.
     * @name shape
     * @memberof dojo
     * @static
     * @function
     * @param {number[][]} points - 다각형의 꼭짓점 목록
     * @param {string} fillColor - 채우거나 그릴 색상
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function shape(points, fillColor) {
      gymContext.fillStyle = fillColor;
      gymContext.beginPath();
      points.forEach(
        /**
         * 첫 점에서 경로를 시작하고 나머지 꼭짓점을 잇는다.
         * @name connectGymVertex
         * @memberof dojo
         * @static
         * @function
         * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
         * @param {number} i - 처리 중인 항목의 순서
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        ([x, y], i) => (i ? gymContext.lineTo(x, y) : gymContext.moveTo(x, y)),
      );
      gymContext.closePath();
      gymContext.fill();
    }
    /**
     * 훈련장 안내 문구를 정렬해 그린다.
     * @name txt
     * @memberof dojo
     * @static
     * @function
     * @param {string} s - 그릴 문자열
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @param {number} y - 세로 위치 또는 변위(픽셀)
     * @param {number} size - 글자 크기
     * @param {string} fillColor - 채우거나 그릴 색상
     * @param {string} [align='left'] - 가로 정렬 방향
     * @param {string} [font='sans-serif'] - 글꼴 이름
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function txt(s, x, y, size, fillColor, align = 'left', font = 'sans-serif') {
      gymContext.font = '900 ' + size + 'px ' + font;
      gymContext.textAlign = align;
      gymContext.fillStyle = fillColor;
      gymContext.fillText(s, x, y);
    }
    box(0, 0, 640, 234, '#4a5150');
    // Aged brickwork with mortar edges, mineral stains and chipped paint.
    for (let y = 12; y < 232; y += 7)
      for (let x = -(y % 14 < 7 ? 0 : 9); x < 640; x += 19) {
        box(x, y, 18, 6, ['#555650', '#555a53', '#575952', '#505650', '#5d5b53'][rand(5)]);
        if (rand(3) === 1) box(x + 1, y, 13, 1, '#636158');
        if (rand(5) === 1) box(x + 3 + rand(8), y + 2, rand(5) + 1, 1, '#474d49');
      }
    // Frosted clerestory windows with a matching distant factory silhouette.
    for (const [x, width] of [
      [20, 119],
      [155, 100],
      [359, 124],
      [499, 115],
    ]) {
      box(x - 3, 27, width + 6, 66, '#303f40');
      box(x, 29, width, 60, '#b6af8b');
      const glow = gymContext.createLinearGradient(0, 29, 0, 88);
      glow.addColorStop(0, '#9bb5ad');
      glow.addColorStop(0.55, '#e5d8aa');
      glow.addColorStop(1, '#f7c78a');
      box(x + 2, 31, width - 4, 56, glow);
      for (let j = 0; j < width - 5; j += 9) {
        const h = 2 + rand(12);
        box(x + 3 + j, 86 - h, 7, h, '#9eaa97');
      }
      for (let j = 0; j < 26; j++)
        box(x + 3 + rand(width - 7), 31 + rand(52), 1, 2 + rand(6), 'rgba(255,240,186,.22)');
      for (let j = 0; j < width; j += 24) {
        box(x + j, 29, 3, 60, '#485d59');
        box(x + j + 3, 29, 1, 60, '#859384');
      }
      box(x, 55, width, 3, '#50635b');
      box(x - 4, 89, width + 8, 4, '#959487');
      box(x - 5, 93, width + 9, 2, '#363e3b');
    }
    // Worn cream enamel club plaque with deep red hand-painted type.
    box(180, 109, 264, 56, '#303a39');
    box(178, 106, 264, 55, '#b1a585');
    box(181, 109, 258, 48, '#ddc9a2');
    box(184, 112, 252, 1, '#9e6455');
    box(184, 153, 252, 1, '#9e6455');
    txt('JAEWON  •  BOXING CLUB', 310, 122, 7, '#655c50', 'center');
    txt('재원 체육관', 310, 147, 25, '#8d473c', 'center');
    for (const x of [185, 432]) for (const y of [114, 150]) box(x, y, 2, 2, '#716d60');
    for (let i = 0; i < 40; i++) box(181 + rand(256), 109 + rand(48), 1 + rand(2), 1, 'rgba(89,77,64,.28)');
    // Lower wall padding, electric conduit and pipes.
    box(0, 164, 640, 63, '#323f40');
    for (let x = -2; x < 640; x += 24) {
      box(x + 1, 168, 22, 55, ['#495651', '#44534f', '#414e4b'][rand(3)]);
      box(x + 2, 169, 20, 1, '#617069');
      box(x + 20, 171, 1, 49, '#36443f');
    }
    for (let x of [2, 144, 346, 487, 629]) {
      box(x, 16, 5, 148, '#364440');
      box(x + 1, 16, 1, 148, '#7a8070');
      for (let y = 39; y < 164; y += 36) box(x - 1, y, 7, 2, '#505b53');
    }
    // Championship notices, dog-eared posters with original two-tone artwork.
    /**
     * 체육관 포스터의 테두리와 글자를 그린다.
     * @name poster
     * @memberof dojo
     * @static
     * @function
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @param {number} y - 세로 위치 또는 변위(픽셀)
     * @param {number} width - 가로 폭(픽셀)
     * @param {number} height - 세로 길이(픽셀)
     * @param {string} color - 표시 색상
     * @param {string} ink - 글자 색상
     * @param {string} caption - 포스터 제목
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function poster(x, y, width, height, color, ink, caption) {
      box(x + 1, y + 2, width, height, '#40413e');
      box(x, y, width, height, color);
      box(x + 2, y + 2, width - 4, 2, ink);
      txt(caption, x + width / 2, y + 9, 5, ink, 'center');
      shape(
        [
          [x + 3, y + height - 8],
          [x + 7, y + 15],
          [x + 11, y + 13],
          [x + 9, y + 10],
          [x + 15, y + 10],
          [x + 16, y + 15],
          [x + 19, y + 13],
          [x + 22, y + 11],
          [x + 22, y + 14],
          [x + 15, y + 21],
          [x + 17, y + height - 8],
        ],
        ink,
      );
      for (let j = 0; j < 2; j++) box(x + 3, y + height - 6 + j * 2, width - 6 - j * 5, 1, ink);
      box(x + 1, y, 4, 2, '#b5ab8c');
      box(x + width - 5, y + height - 2, 4, 2, '#b5ab8c');
    }
    poster(99, 113, 24, 38, '#aa6957', '#4c4743', 'FIGHT');
    poster(127, 120, 23, 32, '#bca57e', '#535b52', 'TITLE');
    poster(474, 119, 24, 36, '#b5b1a0', '#4c5756', 'OPEN');
    // Timber canvas floor and back edge of the training ring.
    const mat = gymContext.createLinearGradient(0, 218, 0, 300);
    mat.addColorStop(0, '#696d62');
    mat.addColorStop(0.42, '#868477');
    mat.addColorStop(1, '#777769');
    box(0, 220, 640, 80, mat);
    for (let i = 0; i < 2100; i++)
      box(rand(640), 222 + rand(78), 1 + rand(3), 1, ['#73786d', '#818476', '#88897a', '#797e71'][rand(4)]);
    for (let y of [228, 251, 288]) {
      box(0, y, 640, 1, '#636d63');
      box(0, y + 1, 640, 1, '#999b85');
    }
    for (let x = -270; x < 980; x += 120) line(320 + (x - 320) * 0.48, 221, x, 300, '#606b61');
    shape(
      [
        [43, 300],
        [59, 300],
        [239, 225],
        [233, 225],
      ],
      '#aa9f82',
    );
    shape(
      [
        [586, 300],
        [601, 300],
        [411, 225],
        [404, 225],
      ],
      '#aaa286',
    );
    // Industrial roof girders and riveted latticework.
    box(0, 0, 640, 13, '#273638');
    box(0, 13, 640, 3, '#68716a');
    for (let x = -10; x < 660; x += 56) {
      line(x, 2, x + 25, 23, '#384548', 3);
      line(x + 25, 23, x + 54, 2, '#384548', 3);
      box(x + 24, 21, 4, 3, '#829084');
    }
    box(0, 23, 640, 3, '#46514d');
    // Counterweighted wall-mounted speedball bracket.
    box(538, 99, 5, 38, '#313d3d');
    line(541, 101, 568, 122, '#354346', 2);
    box(540, 122, 42, 3, '#28363b');
    box(548, 125, 31, 2, '#a18062');
    box(561, 127, 2, 5, '#343e40');
    shape(
      [
        [561, 132],
        [564, 132],
        [567, 141],
        [566, 146],
        [563, 148],
        [558, 146],
        [557, 142],
      ],
      '#713f36',
    );
    box(559, 138, 2, 6, '#ae6b4f');
    // Low wooden bench, folded towel, water bottles and free weights.
    box(458, 200, 62, 4, '#9d7858');
    box(458, 204, 62, 2, '#584d41');
    box(463, 206, 4, 14, '#354041');
    box(511, 206, 4, 14, '#354041');
    box(477, 197, 13, 3, '#bbb3a1');
    box(478, 200, 5, 6, '#ada99b');
    box(480, 202, 3, 1, '#887775');
    box(499, 192, 4, 8, '#92a59b');
    box(500, 190, 2, 2, '#5d716d');
    for (let x of [527, 547, 572]) {
      box(x, 214, 17, 2, '#939285');
      for (let end of [x, x + 12]) {
        box(end, 211, 5, 8, '#303c3d');
        box(end + 1, 210, 2, 10, '#52605a');
      }
    }
    // Back ropes sag a few pixels between posts, behind all fighter silhouettes.
    for (const [y, base, shine] of [
      [170, '#713f3f', '#a96b5d'],
      [187, '#92968a', '#c0c2ac'],
      [203, '#344b51', '#60777a'],
    ]) {
      for (let x = 18; x <= 621; x++) {
        const bend = Math.round(3 * Math.sin(((x - 18) * Math.PI) / 603));
        box(x, y + bend, 1, 3, base);
        box(x, y + bend, 1, 1, shine);
      }
    }
    for (const [x, main, edge] of [
      [16, '#8b4841', '#b9715d'],
      [619, '#34565d', '#678183'],
    ]) {
      box(x - 2, 154, 5, 76, '#344341');
      box(x - 3, 162, 9, 43, main);
      box(x - 3, 163, 2, 40, edge);
      for (let yy of [171, 187, 202]) box(x - 4, yy, 11, 2, '#494b44');
      box(x - 5, 226, 12, 3, '#4a514b');
    }
    // High windows cast diagonal shafts with the mullion shadows intact.
    gymContext.save();
    gymContext.globalCompositeOperation = 'screen';
    for (const x of [19, 155, 364, 503]) {
      const ray = gymContext.createLinearGradient(x, 78, x + 118, 299);
      ray.addColorStop(0, 'rgba(241,199,134,.09)');
      ray.addColorStop(0.8, 'rgba(234,204,146,.15)');
      ray.addColorStop(1, 'rgba(238,215,161,.03)');
      for (let i = 0; i < 3; i++)
        shape(
          [
            [x + i * 24, 92],
            [x + i * 24 + 19, 92],
            [x + i * 24 + 144, 300],
            [x + i * 24 + 111, 300],
          ],
          ray,
        );
    }
    gymContext.restore();
    const shade = gymContext.createRadialGradient(315, 161, 100, 316, 155, 365);
    shade.addColorStop(0, 'transparent');
    shade.addColorStop(1, 'rgba(10,22,26,.39)');
    box(0, 0, 640, 300, shade);
    return surface;
  }
  /**
   * 시간에 따라 매달린 샌드백의 각도를 바꾼다.
   * @name bag
   * @memberof dojo
   * @static
   * @function
   * @param {CanvasRenderingContext2D} gymContext - 배경용 그리기 컨텍스트
   * @param {number} x - 가로 위치 또는 변위(픽셀)
   * @param {number} t - 동작 시각 또는 정규화한 진행률
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function bag(gymContext, x, t) {
    // The leather bag pivots with its suspension chain, keeping a weighted silhouette.
    gymContext.save();
    gymContext.translate(x, 18);
    gymContext.rotate(Math.sin(t * 1.13) * 0.017);
    /**
     * 샌드백의 직사각형 무늬를 채운다.
     * @name paintBagRect
     * @memberof dojo
     * @static
     * @function
     * @param {number} x - 가로 위치 또는 변위(픽셀)
     * @param {number} y - 세로 위치 또는 변위(픽셀)
     * @param {number} width - 가로 폭(픽셀)
     * @param {number} height - 세로 길이(픽셀)
     * @param {string} fillColor - 채우거나 그릴 색상
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
     */
    const paintBagRect = (x, y, width, height, fillColor) => {
      gymContext.fillStyle = fillColor;
      gymContext.fillRect(x, y, width, height);
    };
    /**
     * 샌드백의 다각형 부분을 그린다.
     * @name paintBagPolygon
     * @memberof dojo
     * @static
     * @function
     * @param {number[][]} points - 다각형의 꼭짓점 목록
     * @param {string} fillColor - 채우거나 그릴 색상
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
     */
    const paintBagPolygon = (points, fillColor) => {
      gymContext.fillStyle = fillColor;
      gymContext.beginPath();
      points.forEach(
        /**
         * 샌드백의 외곽선을 순서대로 연결한다.
         * @name connectBagVertex
         * @memberof dojo
         * @static
         * @function
         * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
         * @param {number} i - 처리 중인 항목의 순서
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        ([x, y], i) => (i ? gymContext.lineTo(x, y) : gymContext.moveTo(x, y)),
      );
      gymContext.closePath();
      gymContext.fill();
    };
    paintBagRect(-4, -2, 8, 4, '#222f33');
    for (let i = 0; i < 14; i++) {
      paintBagRect(-1, i * 4, 3, 3, '#8a9184');
      paintBagRect(0, i * 4 + 1, 1, 2, '#3e4644');
    }
    for (let i = 0; i < 16; i++) {
      paintBagRect(-i * 0.6, 55 + i, 2, 2, '#9a9783');
      paintBagRect(i * 0.6, 55 + i, 2, 2, '#707b72');
    }
    paintBagPolygon(
      [
        [-9, 68],
        [9, 68],
        [14, 74],
        [15, 133],
        [13, 142],
        [8, 146],
        [-9, 146],
        [-14, 142],
        [-16, 134],
        [-15, 76],
      ],
      '#402c30',
    );
    paintBagPolygon(
      [
        [-10, 73],
        [5, 71],
        [11, 76],
        [11, 136],
        [7, 142],
        [-8, 142],
        [-12, 137],
        [-13, 80],
      ],
      '#8d4e40',
    );
    paintBagPolygon(
      [
        [-8, 73],
        [-4, 73],
        [-5, 135],
        [-9, 140],
        [-11, 135],
      ],
      '#ab6852',
    );
    paintBagRect(8, 78, 2, 59, '#754338');
    paintBagRect(-14, 76, 28, 4, '#593d38');
    paintBagRect(-13, 78, 26, 1, '#b47a5f');
    paintBagRect(-14, 133, 28, 4, '#543b36');
    paintBagRect(-6, 87, 14, 9, '#c7ae8d');
    paintBagRect(-4, 89, 10, 1, '#774e42');
    paintBagRect(-3, 91, 8, 2, '#855445');
    for (let i = 0; i < 9; i++) paintBagRect(5, 99 + i * 3, 1, 2, '#a56b52');
    gymContext.restore();
  }
  /**
   * 정적 배경 위에 움직이는 훈련 기구를 합성한다.
   * @name drawDojo
   * @memberof dojo
   * @static
   * @function
   * @param {CanvasRenderingContext2D} ctx - 게임 화면의 2D 컨텍스트
   * @param {number} [time=0] - 연출 시각(초)
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
   */
  return function drawDojo(ctx, time = 0) {
    if (!scene) scene = paintGym();
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(scene, 0, 0);
    bag(ctx, 69, time);
    ctx.fillStyle = 'rgba(255,234,181,.48)';
    for (let i = 0; i < 28; i++) {
      const x = 35 + ((i * 79) % 569) + Math.sin(time * 0.35 + i) * 3,
        y = 47 + ((i * 43 + time * (1 + (i % 3))) % 174);
      ctx.fillRect(x | 0, y | 0, 1, 1);
    }
    ctx.restore();
  };
})();
window.drawDojo = drawDojo;
