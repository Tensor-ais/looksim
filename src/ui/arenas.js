/**
 * 전장 추첨과 전환.
 * @namespace arenas
 */
/**
 * 다섯 전장의 미리보기와 전투용 배경을 준비한다.
 * @name initializeArenas
 * @memberof arenas
 * @static
 * @function
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
(() => {
  const titles = ['어두운 밤 길거리', '재원고', '일해회 4계열사 건물 앞', '어두운 밤 도로', '빅딜 거리'];
  const original = window.drawStage;
  const scenes = titles.map(
    /**
     * 전장 하나를 저장할 캔버스를 만든다.
     * @name createSurface
     * @memberof arenas
     * @static
     * @function
     * @returns {HTMLCanvasElement} 완성한 그림을 담은 캔버스
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    () => {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 300;
      return canvas;
    },
  );
  original(scenes[0].getContext('2d'), 0);
  const atlas = new Image();
  atlas.src = 'arenas.webp';
  const ready = atlas
    .decode()
    .then(
      /**
       * 배경 아틀라스를 디코딩한 뒤 전장 캐시를 채운다.
       * @name decodeAtlas
       * @memberof arenas
       * @static
       * @function
       * @returns {boolean} 조건의 충족 여부
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      () => {
        // Keep scenery above the shared foot line at y=249.
        const tiles = [
          [0, 0, 910, 427, 370],
          [918, 0, 911, 427, 352],
          [0, 433, 910, 427, 310],
          [918, 433, 911, 427, 315],
        ];
        tiles.forEach(
          /**
           * 발밑 기준선을 맞춰 전장 이미지를 위아래로 나눠 그린다.
           * @name drawTile
           * @memberof arenas
           * @static
           * @function
           * @param {number[]} tuple0 - 배경 영역과 지평선 좌표
           * @param {number} i - 처리 중인 항목의 순서
           * @returns {void} 별도의 반환값 없음
           * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
           */
          ([x, y, w, h, horizon], i) => {
            const ctx = scenes[i + 1].getContext('2d');
            ctx.drawImage(atlas, x, y, w, horizon, 0, 0, 640, 222);
            ctx.drawImage(atlas, x, y + horizon, w, h - horizon, 0, 222, 640, 78);
            const shade = ctx.createLinearGradient(0, 65, 0, 270);
            shade.addColorStop(0, 'rgba(12,16,33,0)');
            shade.addColorStop(1, i === 2 ? 'rgba(12,16,33,.04)' : 'rgba(12,16,33,.25)');
            ctx.fillStyle = shade;
            ctx.fillRect(0, 0, 640, 300);
          },
        );
        return true;
      },
    )
    .catch(
      /**
       * 이미지 로딩 실패를 추첨 화면에 알린다.
       * @name reportDecodeFailure
       * @memberof arenas
       * @static
       * @function
       * @returns {boolean} 조건의 충족 여부
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      () => false,
    );
  let active = 0,
    run = null,
    audio;
  /**
   * 선택된 전장의 배경을 원본 또는 캐시에서 그린다.
   * @name drawStage
   * @memberof arenas
   * @static
   * @function
   * @param {CanvasRenderingContext2D} ctx - 게임 화면의 2D 컨텍스트
   * @param {number} time - 연출 시각(초)
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 유효하지 않은 그리기 대상이나 리소스를 사용하면 캔버스 호출이 실패할 수 있다.
   */
  window.drawStage = (ctx, time) => {
    if (!active) return original(ctx, time);
    ctx.drawImage(scenes[active], 0, 0);
  };
  /**
   * 첫 사용자 입력으로 효과음 재생을 준비한다.
   * @name unlock
   * @memberof arenas
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function unlock() {
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended')
        audio.resume().catch(
          /**
           * 오디오가 허용되지 않아도 추첨을 진행한다.
           * @name ignoreAudioError
           * @memberof arenas
           * @static
           * @function
           * @returns {void} 별도의 반환값 없음
           * @throws {Error} 직접 발생시키는 예외는 없다.
           */
          () => {},
        );
    } catch {}
  }
  document.addEventListener('pointerdown', unlock, {
    once: true,
  });
  document.addEventListener('keydown', unlock, {
    once: true,
  });
  /**
   * 주파수와 길이를 지정해 추첨 효과음을 예약한다.
   * @name chime
   * @memberof arenas
   * @static
   * @function
   * @param {number} hz - 발진 주파수(Hz)
   * @param {number} length - 음의 지속 시간(초)
   * @param {number} [delay=0] - 재생 시작 지연 시간(초)
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function chime(hz, length, delay = 0) {
    if (audio?.state !== 'running') return;
    const note = audio.createOscillator(),
      volume = audio.createGain();
    const t = audio.currentTime + delay;
    note.type = 'triangle';
    note.frequency.value = hz;
    volume.gain.setValueAtTime(0.0001, t);
    volume.gain.exponentialRampToValueAtTime(0.076, t + 0.005);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + length);
    note.connect(volume).connect(audio.destination);
    note.start(t);
    note.stop(t + length);
  }
  /**
   * 편향 없이 0부터 4까지의 전장 번호를 추출한다.
   * @name randomIndex
   * @memberof arenas
   * @static
   * @function
   * @returns {number} 계산한 수치
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function randomIndex() {
    const byte = new Uint8Array(1);
    do {
      crypto.getRandomValues(byte);
    } while (byte[0] === 255);
    return byte[0] % 5;
  }
  /**
   * 추첨 프레임을 취소하고 화면과 입력 상태를 복원한다.
   * @name reset
   * @memberof arenas
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function reset() {
    active = 0;
    document.querySelector('main').inert = false;
    if (!run) return;
    cancelAnimationFrame(run.frame);
    run.screen.remove();
    run = null;
  }
  /**
   * 중복 실행을 막고 로컬 또는 공유된 결과에 따라 전장을 추첨한다.
   * @name roll
   * @memberof arenas
   * @static
   * @function
   * @param {Function} begin - 추첨이 끝난 뒤 실행할 전투 시작 함수
   * @param {(Object|null|undefined)} shared - 방이 공유한 당첨 번호와 경과 시간
   * @returns {Promise.<void>} 비동기 처리 완료
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  async function roll(begin, shared) {
    if (run) return;
    const screen = document.createElement('section');
    screen.className = 'arena-roll';
    screen.tabIndex = -1;
    screen.innerHTML =
      '<div class="arena-inner"><div class="arena-kicker">STAGE SELECT</div><h1 aria-live="polite">전장 추첨 중</h1><div class="arena-grid"></div></div>';
    const session = {
      screen,
    };
    run = session;
    window.stopFight();
    document.querySelector('main').inert = true;
    document.body.append(screen);
    screen.focus();
    const entered = performance.now();
    const winner = shared?.index ?? randomIndex();
    const loaded = await ready;
    if (run !== session) return;
    if (!loaded) {
      screen.querySelector('h1').textContent = '맵을 불러오지 못했어.';
      const reload = document.createElement('button');
      reload.className = 'am-btn';
      reload.textContent = '다시 불러오기';
      /**
       * 배경 로드 실패 후 페이지를 다시 불러온다.
       * @name retryLoading
       * @memberof arenas
       * @static
       * @function
       * @returns {void} 별도의 반환값 없음
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      reload.onclick = () => location.reload();
      screen.querySelector('.arena-inner').append(reload);
      return;
    }
    const start = shared ? entered - shared.elapsed : performance.now();
    const cards = scenes.map(
      /**
       * 미리보기와 전장 이름을 담은 카드를 만든다.
       * @name makePreview
       * @memberof arenas
       * @static
       * @function
       * @param {HTMLCanvasElement} canvas - 그리기 대상 캔버스
       * @param {number} i - 처리 중인 항목의 순서
       * @returns {HTMLElement} 문서 요소
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (canvas, i) => {
        const card = document.createElement('figure');
        const label = document.createElement('figcaption');
        label.textContent = titles[i];
        card.append(canvas, label);
        screen.querySelector('.arena-grid').append(card);
        return card;
      },
    );
    // Increasing intervals, normalized to the same four seconds for every result.
    const steps = 30 + winner;
    const times = [0];
    for (let n = 1; n <= steps; n++) times.push(times[n - 1] + 53 + 405 * (n / steps) ** 5);
    let step = -1;
    /**
     * 경과 시간에 따라 노란 테두리를 감속하고 선택을 확정한다.
     * @name tick
     * @memberof arenas
     * @static
     * @function
     * @param {number} now - 프레임 기준 시각(밀리초)
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    function tick(now) {
      if (run !== session) return;
      const elapsed = Math.max(0, now - start);
      let next = step;
      while (next < steps && elapsed >= (4000 * times[next + 1]) / times[steps]) next++;
      if (step !== next) {
        if (step >= 0) cards[step % 5].classList.remove('lit');
        step = next;
        cards[step % 5].classList.add('lit');
        if (step === steps) {
          screen.classList.add('settled');
          screen.querySelector('h1').textContent = titles[winner];
          [523, 659, 784, 1046].forEach(
            /**
             * 확정 효과음의 각 음에 시차를 둔다.
             * @name playNote
             * @memberof arenas
             * @static
             * @function
             * @param {number} hz - 발진 주파수(Hz)
             * @param {number} i - 처리 중인 항목의 순서
             * @returns {void} 별도의 반환값 없음
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            (hz, i) => chime(hz, 0.45, i * 0.074),
          );
        } else chime(580 + (step % 5) * 62, 0.052);
      }
      if (elapsed >= 5750) screen.classList.add('darken');
      if (elapsed < 6000) {
        session.frame = requestAnimationFrame(tick);
        return;
      }
      active = winner;
      document.querySelector('.location').textContent =
        '◆　STAGE 0' + (winner + 1) + '　/　' + titles[winner];
      document.getElementById('arena').setAttribute('aria-label', titles[winner] + ' 대전 경기장');
      document.querySelector('main').inert = false;
      begin();
      screen.classList.add('depart');
      setTimeout(
        /**
         * 현재 추첨 세션인지 확인한 뒤 전투로 넘긴다.
         * @name finishTransition
         * @memberof arenas
         * @static
         * @function
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        () => {
          screen.remove();
          if (run === session) run = null;
        },
        360,
      );
    }
    session.frame = requestAnimationFrame(tick);
  }
  window.Arenas = {
    roll,
    reset,
  };
})();
