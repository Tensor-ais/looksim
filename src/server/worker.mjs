/**
 * 배포용 HTTP 요청 처리.
 * @namespace worker
 */
export default {
  /**
   * 방 API와 내장 정적 파일의 요청을 구분해 응답한다.
   * @name fetch
   * @memberof worker
   * @static
   * @function
   * @param {Request} request - 들어온 HTTP 요청
   * @param {Object} environment - DB 바인딩을 포함한 실행 환경
   * @returns {Promise.<Response>} 요청에 대한 HTTP 응답
   * @throws {Error} 요청 해석이나 방 처리 중 발생한 예외는 호출자에게 전달된다.
   */
  async fetch(request, environment) {
    const url = new URL(request.url);
    if (url.pathname === '/api/room') return rooms(request, environment);
    const asset = assets[url.pathname === '/' ? '/index.html' : url.pathname];
    if (!asset)
      return new Response('Not found', {
        status: 404,
      });
    return new Response(
      Uint8Array.from(
        atob(asset[1]),
        /**
         * 디코딩된 한 문자를 응답 바이트로 바꾼다.
         * @name readByte
         * @memberof worker
         * @static
         * @function
         * @param {string} c - 채우거나 그릴 색상
         * @returns {number} 계산한 수치
         * @throws {Error} 요청 해석이나 방 처리 중 발생한 예외는 호출자에게 전달된다.
         */
        (c) => c.charCodeAt(0),
      ),
      {
        headers: {
          'Content-Type': asset[0],
          'Cache-Control': 'no-cache',
        },
      },
    );
  },
};
