/**
 * 전투 화면과 일시정지.
 * @namespace fight_view
 */
/**
 * 대전 전후의 화면 전환과 일시정지 버튼을 연결한다.
 * @name bindFightView
 * @memberof fight_view
 * @static
 * @function
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
(() => {
  const body = document.body;
  const stage = document.querySelector('.stage');
  const meters = [...document.querySelectorAll('.super-meter')];
  /**
   * 양측 최대 체력과 필살기 게이지를 갱신한다.
   * @name updateMeters
   * @memberof fight_view
   * @static
   * @function
   * @param {...Object} players - 화면 좌우 순서의 파이터 정보
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.updateMeters = (...players) =>
    players.forEach(
      /**
       * 플레이어별 게이지 노출과 충전 표시를 맞춘다.
       * @name refreshMeter
       * @memberof fight_view
       * @static
       * @function
       * @param {Object} fighter - 파이터 상태
       * @param {number} i - 처리 중인 항목의 순서
       * @returns {void} 별도의 반환값 없음
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (fighter, i) => {
        document.getElementById(i ? 'h2' : 'h1').max = fighter.maxHP || 160;
        meters[i].hidden = fighter.id === 1;
        const value = fighter.meter;
        meters[i].setAttribute('aria-label', '필살기 게이지');
        meters[i].value = value;
        meters[i].classList.toggle('charged', value >= 100);
      },
    );
  const drawer = el('aiPause');
  /**
   * 옵션을 닫고 전투 화면 스타일을 전환한다.
   * @name view
   * @memberof fight_view
   * @static
   * @function
   * @param {boolean} active - 전투 화면 활성 여부
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function view(active) {
    if (drawer.open) drawer.close();
    window.fightOptionsOpen = false;
    body.classList.remove('fight-options');
    body.classList.toggle('combat-view', active);
  }
  // All three modes enter through startFight. Practice resets reuse it too.
  const start = window.startFight,
    stop = window.stopFight,
    demo = window.demoFight;
  /**
   * 기본 화면으로 돌아간 뒤 미리보기를 실행한다.
   * @name demoFight
   * @memberof fight_view
   * @static
   * @function
   * @param {...*} args - 기존 함수에 순서대로 전달할 인자
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.demoFight = (...args) => {
    view(false);
    demo(...args);
  };
  /**
   * 기본 대전 시작 함수를 호출하고 전투 화면을 연다.
   * @name startFight
   * @memberof fight_view
   * @static
   * @function
   * @param {...*} args - 기존 함수에 순서대로 전달할 인자
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.startFight = (...args) => {
    view(true);
    start(...args);
  };
  /**
   * 전투 화면 표시를 해제하고 엔진을 정지한다.
   * @name stopFight
   * @memberof fight_view
   * @static
   * @function
   * @param {...*} args - 기존 함수에 순서대로 전달할 인자
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.stopFight = (...args) => {
    view(false);
    stop(...args);
  };
  const finish = window.finishFight;
  /**
   * 전투 화면을 닫고 승패 처리를 전달한다.
   * @name finishFight
   * @memberof fight_view
   * @static
   * @function
   * @param {boolean} won - 로컬 플레이어 승리 여부
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.finishFight = (won) => {
    view(false);
    finish(won);
  };
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'resume-fight';
  back.textContent = '전투로 돌아가기';
  document.querySelector('.marquee').append(back);
  /**
   * 일시정지 메뉴의 표시와 입력 차단을 전환한다.
   * @name options
   * @memberof fight_view
   * @static
   * @function
   * @param {boolean} open - 옵션 창 열림 여부
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function options(open) {
    window.clearFightInput();
    window.fightOptionsOpen = open;
    if (drawer.open || (!training && !body.classList.contains('online-fight'))) {
      if (open) {
        drawer.showModal();
        el('aiResume').focus();
      } else if (drawer.open) drawer.close();
      return;
    }
    body.classList.toggle('fight-options', open);
    if (open) back.focus();
    else back.blur();
  }
  /**
   * 계속하기 버튼으로 전투를 재개한다.
   * @name resumeFight
   * @memberof fight_view
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  el('aiResume').onclick = () => options(false);
  /**
   * 메인 메뉴로 나가는 명령을 전달한다.
   * @name leaveFight
   * @memberof fight_view
   * @static
   * @function
   * @returns {Promise.<void>} 메뉴 복귀 완료
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  el('aiHome').onclick = () => window.arcadeAction('leave');
  /**
   * 조작법 대화상자를 연다.
   * @name showControls
   * @memberof fight_view
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  el('aiGuide').onclick = () => el('guide').showModal();
  drawer.addEventListener(
    'cancel',
    /**
     * 기본 취소 동작 대신 일시정지를 해제한다.
     * @name cancelOptions
     * @memberof fight_view
     * @static
     * @function
     * @param {Event} event - 브라우저에서 전달한 이벤트
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (event) => {
      event.preventDefault();
      options(false);
    },
  );
  /**
   * 뒤로 가기 버튼으로 옵션을 닫는다.
   * @name closeOptions
   * @memberof fight_view
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  back.onclick = () => options(false);
  /**
   * 전투 화면을 누르면 옵션 표시를 전환한다.
   * @name toggleOptions
   * @memberof fight_view
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  stage.onclick = () => {
    if (body.classList.contains('combat-view')) options(!window.fightOptionsOpen);
  };
  window.addEventListener(
    'keydown',
    /**
     * 키보드로 전투 옵션을 전환한다.
     * @name handleOptionsKey
     * @memberof fight_view
     * @static
     * @function
     * @param {Event} event - 브라우저에서 전달한 이벤트
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (event) => {
      if (
        event.code !== 'Escape' ||
        event.repeat ||
        !body.classList.contains('combat-view') ||
        el('guide').open
      )
        return;
      event.preventDefault();
      options(!window.fightOptionsOpen);
    },
  );
})();
