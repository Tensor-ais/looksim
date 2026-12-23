/**
 * 전체 화면 전환.
 * @namespace fullscreen
 */
/**
 * 전체 화면 지원 여부와 클릭 리스너를 초기화한다.
 * @name bindFullscreen
 * @memberof fullscreen
 * @static
 * @function
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
(() => {
  const root = document.documentElement;
  const supported = document.fullscreenEnabled && !!root.requestFullscreen;
  let firstMode = true;
  /**
   * 전체 화면 상태에 맞춰 버튼을 동기화한다.
   * @name sync
   * @memberof fullscreen
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function sync() {
    document.querySelectorAll('.fullscreen-toggle').forEach(
      /**
       * 버튼 하나의 표시 여부와 문구를 바꾼다.
       * @name syncButton
       * @memberof fullscreen
       * @static
       * @function
       * @param {HTMLButtonElement} button - 표시를 바꿀 버튼
       * @returns {void} 별도의 반환값 없음
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (button) => {
        button.hidden = !supported;
        button.textContent = document.fullscreenElement ? '전체 화면 종료' : '전체 화면';
      },
    );
  }
  document.addEventListener('fullscreenchange', sync);
  document.addEventListener(
    'click',
    /**
     * 첫 모드 선택이나 전체 화면 버튼 클릭에 대응한다.
     * @name handleFullscreenClick
     * @memberof fullscreen
     * @static
     * @function
     * @param {Event} event - 브라우저에서 전달한 이벤트
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (event) => {
      if (!supported) return;
      const button = event.target.closest('button');
      if (!button) return;
      if (button.classList.contains('fullscreen-toggle')) {
        firstMode = false;
        const change = document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen();
        change.catch(sync);
      } else if (firstMode && button.closest('.am-modes')) {
        firstMode = false;
        if (!document.fullscreenElement) root.requestFullscreen().catch(sync);
      }
    },
    true,
  );
  window.syncFullscreenButtons = sync;
  sync();
})();
