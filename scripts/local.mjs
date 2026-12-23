/**
 * 로컬 HTTP와 SQLite 어댑터.
 * @namespace local
 */
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import worker from '../dist/server/index.js';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const database = new DatabaseSync(':memory:');
for (const file of readdirSync('drizzle').sort()) {
  if (file.endsWith('.sql')) database.exec(readFileSync('drizzle/' + file, 'utf8'));
}
const DB = {
  /**
   * SQL을 준비하고 D1 호환 호출 객체를 만든다.
   * @name prepare
   * @memberof local
   * @static
   * @function
   * @param {string} sql - 준비할 SQL 문장
   * @returns {Object} 결과 데이터
   * @throws {Error} 로컬 데이터베이스 또는 서버 호출 실패 시 오류가 전파될 수 있다.
   */
  prepare(sql) {
    const statement = database.prepare(sql);
    let params = [];
    return {
      /**
       * 위치 매개변수를 저장하고 같은 호출 객체를 반환한다.
       * @name bind
       * @memberof local
       * @static
       * @function
       * @param {...*} values - SQL 매개변수에 순서대로 연결할 값
       * @returns {Object} 결과 데이터
       * @throws {Error} 로컬 데이터베이스 또는 서버 호출 실패 시 오류가 전파될 수 있다.
       */
      bind(...values) {
        params = values;
        return this;
      },
      /**
       * 첫 결과 행을 읽거나 없으면 null을 반환한다.
       * @name first
       * @memberof local
       * @static
       * @function
       * @returns {(Object|null)} 처리 결과 또는 대상 없음
       * @throws {Error} 로컬 데이터베이스 또는 서버 호출 실패 시 오류가 전파될 수 있다.
       */
      first() {
        return statement.get(...params) ?? null;
      },
      /**
       * 변경된 행 수를 D1 메타데이터로 감싼다.
       * @name run
       * @memberof local
       * @static
       * @function
       * @returns {Object} 결과 데이터
       * @throws {Error} 로컬 데이터베이스 또는 서버 호출 실패 시 오류가 전파될 수 있다.
       */
      run() {
        return {
          meta: {
            changes: statement.run(...params).changes,
          },
        };
      },
      /**
       * 모든 조회 결과를 배열 속성으로 묶는다.
       * @name all
       * @memberof local
       * @static
       * @function
       * @returns {Object} 결과 데이터
       * @throws {Error} 로컬 데이터베이스 또는 서버 호출 실패 시 오류가 전파될 수 있다.
       */
      all() {
        return {
          results: statement.all(...params),
        };
      },
    };
  },
  /**
   * 여러 명령을 한 트랜잭션으로 처리하고 실패 시 되돌린다.
   * @name batch
   * @memberof local
   * @static
   * @function
   * @param {Object[]} statements - 순서대로 처리할 준비된 명령 목록
   * @returns {Object[]} 계산한 항목의 목록
   * @throws {Error} 명령 실패 시 변경 사항을 롤백하고 원인 오류를 다시 던진다.
   */
  batch(statements) {
    database.exec('BEGIN');
    try {
      const results = statements.map(
        /**
         * 한 명령을 실행해 결과 묶음을 얻는다.
         * @name executeStatement
         * @memberof local
         * @static
         * @function
         * @param {Object} statement - 실행할 명령
         * @returns {Object} 결과 데이터
         * @throws {Error} 로컬 데이터베이스 또는 서버 호출 실패 시 오류가 전파될 수 있다.
         */
        (statement) => statement.all(),
      );
      database.exec('COMMIT');
      return results;
    } catch (error) {
      database.exec('ROLLBACK');
      throw error;
    }
  },
};
const port = Number(process.env.PORT || 8787);
const base = 'http://127.0.0.1:' + port;
const server = createServer(
  /**
   * 로컬 HTTP 요청을 Worker 요청으로 바꿔 상태와 본문을 돌려준다.
   * @name serveGame
   * @memberof local
   * @static
   * @function
   * @param {IncomingMessage} incoming - 로컬 서버가 수신한 HTTP 요청
   * @param {ServerResponse} outgoing - 브라우저로 전송하는 HTTP 응답
   * @returns {Promise.<void>} 비동기 처리 완료
   * @throws {Error} 요청 처리 실패는 HTTP 500으로 응답한다.
   */
  async function serveGame(incoming, outgoing) {
    try {
      const chunks = [];
      let length = 0;
      for await (const chunk of incoming) {
        length += chunk.length;
        if (length > 160000) {
          outgoing.writeHead(413);
          outgoing.end();
          return;
        }
        chunks.push(chunk);
      }
      const request = new Request(new URL(incoming.url, base), {
        method: incoming.method,
        headers: incoming.headers,
        body: incoming.method === 'POST' ? Buffer.concat(chunks) : undefined,
      });
      const response = await worker.fetch(request, {
        DB,
      });
      outgoing.writeHead(response.status, Object.fromEntries(response.headers));
      outgoing.end(Buffer.from(await response.arrayBuffer()));
    } catch (error) {
      console.error(error);
      outgoing.writeHead(500);
      outgoing.end('Local server error');
    }
  },
);
server.listen(
  port,
  '127.0.0.1',
  /**
   * 서버 준비가 끝나면 접속 주소를 출력한다.
   * @name logAddress
   * @memberof local
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 로컬 데이터베이스 또는 서버 호출 실패 시 오류가 전파될 수 있다.
   */
  () => console.log(base),
);
