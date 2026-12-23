/**
 * 캐릭터 초상화.
 * @namespace portraits
 */
// Portraits use integer scanlines so the ink stays crisp at arcade resolution.
/**
 * 이미지가 준비되지 않을 때 픽셀 초상화를 그린다.
 * @name drawFallbackPortrait
 * @memberof portraits
 * @static
 * @function
 * @param {HTMLCanvasElement} canvas - 그리기 대상 캔버스
 * @param {number} id - 파이터 명단의 0 기반 번호
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
 */
function drawFallbackPortrait(canvas, id) {
  const portraitContext = canvas.getContext('2d');
  id = Number(id);
  canvas.width = 128;
  canvas.height = 96;
  const colors = [
    ['#122629', '#28524b', '#80f7c3', '#ffe2cc', '#edb59f', '#ab716e', '#584453'],
    ['#1c2230', '#34445b', '#a7d6ff', '#ffddc4', '#dca384', '#a46357', '#5b404b'],
    ['#2d1c20', '#643730', '#ffb276', '#f2c29e', '#ce9174', '#9d6359', '#583942'],
    ['#261e37', '#50375e', '#e2acff', '#f3c4a9', '#d29b88', '#a46c70', '#604051'],
  ][id];
  const [bg, middle, rim, light, skin, shade, shadow] = colors;
  const ink = '#14151f',
    hair = '#1f232d',
    hairLight = '#37424e';
  /**
   * 초상화의 사각형 영역을 채운다.
   * @name rect
   * @memberof portraits
   * @static
   * @function
   * @param {number} x - 가로 위치 또는 변위(픽셀)
   * @param {number} y - 세로 위치 또는 변위(픽셀)
   * @param {number} w - 가로 폭(픽셀)
   * @param {number} h - 세로 길이(픽셀)
   * @param {string} color - 표시 색상
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  const rect = (x, y, w, h, color) => {
    portraitContext.fillStyle = color;
    portraitContext.fillRect(x, y, w, h);
  };
  /**
   * 문자열 좌표로 정의된 다각형을 채운다.
   * @name shape
   * @memberof portraits
   * @static
   * @function
   * @param {string} color - 표시 색상
   * @param {string} coords - 공백으로 구분한 좌표 쌍
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function shape(color, coords) {
    const p = coords.split(' ').map(
      /**
       * 쉼표로 구분한 한 점을 숫자 쌍으로 변환한다.
       * @name parsePoint
       * @memberof portraits
       * @static
       * @function
       * @param {string} v - 좌표 문자열
       * @returns {number[]} 계산한 좌표 또는 자세 채널
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (v) => v.split(',').map(Number),
    );
    const top = Math.max(
        0,
        Math.min(
          ...p.map(
            /**
             * 초상화의 위쪽 경계를 구하기 위해 높이를 추출한다.
             * @name getUpperBound
             * @memberof portraits
             * @static
             * @function
             * @param {number[]} v - 꼭짓점
             * @returns {number} 계산한 수치
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            (v) => v[1],
          ),
        ),
      ),
      bottom = Math.min(
        96,
        Math.max(
          ...p.map(
            /**
             * 초상화의 아래쪽 경계를 구하기 위해 높이를 추출한다.
             * @name getLowerBound
             * @memberof portraits
             * @static
             * @function
             * @param {number[]} v - 꼭짓점
             * @returns {number} 계산한 수치
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            (v) => v[1],
          ),
        ),
      );
    portraitContext.fillStyle = color;
    for (let y = top; y < bottom; y++) {
      const fy = y + 0.5,
        xs = [];
      p.forEach(
        /**
         * 가로 주사선과 변이 만나는 위치를 기록한다.
         * @name scanEdge
         * @memberof portraits
         * @static
         * @function
         * @param {number[]} tuple0 - 두 성분의 좌표 또는 변위
         * @param {number} i - 처리 중인 항목의 순서
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        ([x1, y1], i) => {
          const [x2, y2] = p[(i + 1) % p.length];
          if ((y1 <= fy && y2 > fy) || (y2 <= fy && y1 > fy))
            xs.push(x1 + ((fy - y1) * (x2 - x1)) / (y2 - y1));
        },
      );
      xs.sort(
        /**
         * 주사선 교차점을 오름차순으로 비교한다.
         * @name compareX
         * @memberof portraits
         * @static
         * @function
         * @param {number} a - 첫 교차점
         * @param {number} b - 둘째 교차점
         * @returns {number} 계산한 수치
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (a, b) => a - b,
      );
      for (let i = 0; i < xs.length; i += 2)
        portraitContext.fillRect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1);
    }
  }
  rect(0, 0, 128, 96, bg);
  shape(middle, '10,96 97,0 128,0 128,96');
  for (let i = 0; i < 13; i++) shape(bg, `${i * 13},0 ${i * 13 + 2},0 ${i * 13 - 94},96 ${i * 13 - 96},96`);
  portraitContext.save();
  if (id === 1) {
    portraitContext.translate(125, 1);
    portraitContext.scale(-1, 1);
  }
  if (id === 2) {
    portraitContext.translate(-7, -6);
    portraitContext.scale(1.11, 1.11);
  }
  if (id === 3) {
    portraitContext.translate(119, 2);
    portraitContext.scale(-1, 1);
  }
  const jacket = ['#e7e6df', '#254472', '#caaebd', '#51445e'][id],
    fold = ['#99a6aa', '#536e83', '#ad909e', '#625563'][id];
  shape(ink, '1,96 9,82 23,74 47,65 51,51 77,53 76,66 102,74 120,87 126,96');
  shape(jacket, '4,96 13,83 29,75 49,67 76,67 102,76 117,86 123,96');
  shape(fold, '6,96 17,83 41,74 29,85 20,89 28,87 24,96');
  shape(fold, '84,72 100,76 117,89 109,85 116,96 95,96');
  shape(shadow, '47,68 54,49 76,51 75,67 87,74 71,87 54,80 41,73');
  shape(skin, '50,69 57,50 75,53 73,68 81,74 72,81 58,77');
  shape(shade, '52,68 57,53 72,57 69,66 61,73 68,78 57,74');
  if (id === 0) {
    shape('#faf9e9', '40,70 49,64 62,79 55,86');
    shape('#fff9e8', '75,66 83,69 80,83 70,78');
    shape(ink, '60,78 70,78 71,83 68,86 71,96 59,96 63,85');
  } else if (id === 2) {
    shape(skin, '31,75 49,65 58,72 72,76 78,68 88,71 97,89 109,96 21,96');
    shape(shade, '29,90 48,79 61,82 65,90 58,86 47,85');
    shape(shade, '69,89 74,80 87,75 82,80 76,82');
    shape(ink, '34,74 44,70 35,84 31,96 18,96');
    shape(ink, '88,71 96,74 113,96 100,96');
  } else {
    shape(ink, '36,73 47,64 65,82 75,73 77,65 90,70 79,84 68,89 48,83');
    shape(fold, '39,72 47,66 59,78 48,74 53,81');
    shape(rim, '76,79 84,70 88,71 81,77');
  }
  // Skull, ear, faceted jaw and reflected cheek light.
  shape(
    ink,
    '38,28 43,16 63,10 79,13 91,24 91,37 88,44 91,51 88,52 86,60 74,68 68,68 50,58 44,51 38,50 34,40',
  );
  shape(skin, '42,29 52,17 74,15 86,21 89,30 87,42 89,50 85,51 84,59 74,66 69,66 52,56 46,48 40,46');
  shape(shade, '40,28 58,20 76,21 80,27 58,32 51,39 49,47 56,55 69,62 75,64 69,66 52,56 44,45');
  shape(light, '61,32 73,28 82,29 83,35 78,39 76,44 69,47 58,44');
  shape(light, '80,46 84,42 88,49 84,50 79,49');
  shape(shade, '73,41 77,37 81,38 78,45 79,49 84,51 78,52 75,49');
  shape(shadow, '79,50 82,50 84,51 81,52 78,52');
  shape(shade, '53,46 59,45 71,48 58,48 54,51');
  shape(shadow, '71,56 75,54 82,54 83,53 82,56 76,56 72,57');
  rect(76, 58, 5, 1, light);
  shape(skin, '36,37 41,36 47,41 47,48 43,49 38,45');
  shape(shadow, '38,39 41,38 45,42 43,42 43,46 41,44 42,42');
  // Brows angle differently for the relaxed southpaw and the scowling boxers.
  shape(ink, id === 0 ? '54,35 58,32 66,32 70,35 64,34 57,35' : '53,31 58,31 71,37 68,38 59,34 53,34');
  shape(ink, '80,35 85,31 89,31 88,34 82,37');
  shape('#fff3dd', '55,38 61,36 70,38 66,41 61,41');
  shape(ink, '54,37 60,35 66,36 70,38 62,37 56,39');
  rect(63, 37, 3, 4, ink);
  rect(65, 37, 1, 1, '#e7efe9');
  shape('#fbe8d2', '81,38 87,35 86,39 82,40');
  rect(84, 36, 2, 3, ink);
  if (id === 0) {
    shape(
      ink,
      '33,38 31,27 35,17 43,10 51,7 61,8 73,4 81,7 88,14 94,19 95,28 91,33 85,37 86,26 79,33 77,38 74,30 66,37 67,29 61,33 60,38 55,35 49,42 47,35 43,40 42,46 39,38',
    );
    shape(hairLight, '34,25 40,14 50,10 62,11 54,16 49,17 41,23');
    shape(hairLight, '62,12 72,7 79,9 86,15 76,12 70,14 65,19');
    shape(hair, '45,29 49,20 61,14 56,23 52,25 48,34');
    shape(hairLight, '77,16 84,17 90,22 87,29 86,22');
  } else if (id === 1) {
    shape(
      ink,
      '36,38 31,30 30,21 34,24 31,14 39,17 38,9 46,12 48,6 53,10 60,4 65,8 76,5 87,10 91,15 93,23 86,29 76,26 63,24 53,29 47,38 44,43 41,36',
    );
    shape(hairLight, '35,18 45,21 54,20 66,13 78,11 86,15 74,15 59,24 47,26');
    shape(hairLight, '43,12 51,15 61,13 67,9 62,15 51,18');
    shape(shadow, '43,31 52,26 59,26 47,34 44,40');
    shape('#e0edec', '23,96 23,82 27,70 30,65 39,60 46,62 50,70 47,77 43,81 41,96');
    shape('#90a5ae', '24,79 30,73 48,69 49,72 32,76 26,83');
    shape('#9eaab1', '23,88 31,83 44,79 42,83 31,87 23,91');
    shape(skin, '28,70 28,63 32,57 38,54 45,55 49,60 49,66 42,70 35,69 31,73');
    shape(shadow, '30,65 33,60 40,57 43,58 36,60');
    shape(shade, '37,66 43,62 49,60 49,64 43,67');
  } else if (id === 2) {
    shape(
      ink,
      '34,43 30,37 32,27 29,25 35,21 34,18 41,12 47,9 45,6 53,7 60,3 65,6 75,4 85,9 91,17 95,20 90,23 80,24 73,20 61,21 54,25 48,31 46,41 41,35 37,37',
    );
    shape(hairLight, '35,26 41,17 52,12 61,11 53,15 46,17 43,23');
    shape(hairLight, '60,9 69,6 79,8 84,11 76,9 71,12');
    shape(shadow, '48,45 52,49 58,53 64,57 68,58 72,55 75,56 78,58 84,56 82,60 73,66 68,65 56,58 50,53');
    for (const [x, y] of [
      [53, 51],
      [57, 53],
      [60, 54],
      [61, 57],
      [66, 58],
      [70, 60],
      [77, 59],
      [78, 61],
      [73, 63],
    ])
      rect(x, y, 2, 1, ink);
    shape(ink, '26,83 31,77 34,78 30,82 37,80 35,83 27,88 33,86 29,94 29,90 24,91');
  } else {
    shape(
      ink,
      '33,40 28,35 31,30 29,25 35,16 48,8 68,6 79,11 86,18 87,26 84,37 81,35 79,24 69,27 64,31 56,29 50,34 46,42 42,35 39,38 40,48 36,46 36,51 32,47',
    );
    shape('#282b34', '28,24 32,15 41,7 54,3 70,4 80,10 86,19 96,21 100,25 95,27 76,26 58,22 39,25');
    shape('#535263', '33,18 41,10 52,6 65,6 52,10 44,18');
    shape('#76727e', '39,22 55,19 72,20 94,23 96,25 77,23 57,22');
    shape(
      ink,
      '41,35 52,36 55,34 71,35 77,37 80,35 90,33 91,36 89,43 83,46 78,44 76,40 73,40 70,46 63,48 57,46 53,40 43,38',
    );
    shape('#343446', '56,37 72,37 68,44 62,46 58,44');
    shape('#474354', '80,38 88,35 86,42 82,44');
    shape('#b6bcce', '57,38 66,37 61,40 58,40');
    rect(84, 37, 3, 1, '#b6bcce');
    rect(42, 47, 2, 3, '#d4cbd9');
    rect(44, 50, 2, 1, '#d4cbd9');
  }
  portraitContext.restore();
}
const fighterPortraits = ['daniel', 'zack', 'vasco', 'vin', 'jay', 'jake', 'kwon', 'olly'].map(
  /**
   * 캐릭터별 초상화 이미지를 미리 요청한다.
   * @name loadPortrait
   * @memberof portraits
   * @static
   * @function
   * @param {string} name - 이름 또는 동작 식별자
   * @returns {HTMLImageElement} 초상화 이미지
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  (name) => {
    const image = new Image();
    image.src = 'portraits/' + name + '-arcade.png';
    return image;
  },
);
/**
 * 로드 상태에 따라 실제 초상화 또는 대체 그림을 선택한다.
 * @name drawPortrait
 * @memberof portraits
 * @static
 * @function
 * @param {HTMLCanvasElement} canvas - 그리기 대상 캔버스
 * @param {number} id - 파이터 명단의 0 기반 번호
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
 */
function drawPortrait(canvas, id) {
  canvas.dataset.portrait = String(id);
  const image = fighterPortraits[id];
  /**
   * 현재 캔버스에 선택된 초상화를 다시 그린다.
   * @name paint
   * @memberof portraits
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
   */
  function paint() {
    if (canvas.dataset.portrait !== String(id) || !image.naturalWidth) return;
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext('2d').drawImage(image, 0, 0);
  }
  if (image.complete && image.naturalWidth) paint();
  else {
    if (id >= 4) {
      canvas.width = 128;
      canvas.height = 128;
      drawFighter(canvas.getContext('2d'), id, 64, 107, 1);
    } else drawFallbackPortrait(canvas, id);
    image.addEventListener('load', paint, {
      once: true,
    });
  }
}
