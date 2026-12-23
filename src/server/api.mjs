/**
 * 방 관리와 상태 동기화.
 * @namespace api
 */
// Six base-32 digits provide 30 random bits. Discard the four excess
// values so the room's five possible stage indices are equally likely.
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
/**
 * 방 코드를 32진수 정수로 변환한다.
 * @name roomNumber
 * @memberof api
 * @static
 * @function
 * @param {string} code - 입력 키 또는 방을 식별하는 코드
 * @returns {number} 계산한 수치
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
function roomNumber(code) {
  return [...code].reduce(
    /**
     * 누적값에 다음 글자의 자릿값을 더한다.
     * @name accumulateDigit
     * @memberof api
     * @static
     * @function
     * @param {number} value - 적용할 수치
     * @param {string} ch - 변환할 한 글자
     * @returns {number} 계산한 수치
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (value, ch) => value * 32 + alphabet.indexOf(ch),
    0,
  );
}
/**
 * 다섯 맵의 확률이 균등하도록 여분의 난수를 버리고 방 코드를 만든다.
 * @name newRoomCode
 * @memberof api
 * @static
 * @function
 * @returns {string} 생성한 문자열
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
function newRoomCode() {
  let code;
  do {
    code = Array.from(
      crypto.getRandomValues(new Uint8Array(6)),
      /**
       * 난수 바이트를 방 코드 문자로 바꾼다.
       * @name encodeDigit
       * @memberof api
       * @static
       * @function
       * @param {number} v - 보간하거나 제한할 수치
       * @returns {string} 생성한 문자열
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (v) => alphabet[v % 32],
    ).join('');
  } while (roomNumber(code) >= 1073741820);
  return code;
}
/**
 * 캐시하지 않는 JSON 응답을 생성한다.
 * @name reply
 * @memberof api
 * @static
 * @function
 * @param {Object} data - 전달받은 상태 또는 API 요청 데이터
 * @param {number} [status=200] - HTTP 응답 상태 코드
 * @returns {Response} 요청에 대한 HTTP 응답
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
const reply = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
/**
 * 요청을 검사하고 매칭과 입장 및 상태 교환을 데이터베이스에 반영한다.
 * @name rooms
 * @memberof api
 * @static
 * @function
 * @param {Request} request - 들어온 HTTP 요청
 * @param {Object} environment - DB 바인딩을 포함한 실행 환경
 * @returns {Promise.<Response>} 요청에 대한 HTTP 응답
 * @throws {Error} DB 작업 실패 시 비동기 요청이 거부된다. 잘못된 요청에는 HTTP 오류 응답을 보낸다.
 */
async function rooms(request, environment) {
  if (request.method !== 'POST')
    return reply(
      {
        error: 'POST 필요',
      },
      405,
    );
  if (request.headers.get('origin') && request.headers.get('origin') !== new URL(request.url).origin)
    return reply({}, 403);
  const body = await request.text();
  if (body.length > 160000) return reply({}, 413);
  let message;
  try {
    message = JSON.parse(body);
  } catch {
    return reply({}, 400);
  }
  const { action, code, token, value } = message;
  const database = environment.DB.withSession
    ? environment.DB.withSession('first-primary')
    : environment.DB;
  const now = Date.now();
  if (action === 'quick' || action === 'quickCancel') {
    if (typeof token !== 'string' || !/^[0-9a-f-]{36}$/i.test(token)) return reply({}, 400);
    if (action === 'quickCancel') {
      await database.batch([
        database
          .prepare(
            'INSERT INTO quick_tickets(token,canceled,created) VALUES(?,1,?) ON CONFLICT(token) DO UPDATE SET canceled=1',
          )
          .bind(token, now),
        database.prepare('DELETE FROM rooms WHERE quick=1 AND (host=? OR guest=?)').bind(token, token),
      ]);
      return reply({});
    }
    const newCode = newRoomCode();
    // D1 executes this batch atomically. Claiming a peer and removing our
    // waiting room must happen together so a third player cannot claim us.
    const result = await database.batch([
      database.prepare('DELETE FROM quick_tickets WHERE created<?').bind(now - 86400000),
      database.prepare('DELETE FROM rooms WHERE quick=1 AND guest IS NULL AND seen0<?').bind(now - 15000),
      database.prepare('INSERT OR IGNORE INTO quick_tickets(token,created) VALUES(?,?)').bind(token, now),
      database
        .prepare(
          'INSERT OR IGNORE INTO rooms(code,host,seen0,quick,ready0,ready1) SELECT ?,?,?,1,1,1 WHERE EXISTS(SELECT 1 FROM quick_tickets WHERE token=? AND canceled=0) AND NOT EXISTS(SELECT 1 FROM rooms WHERE host=? OR guest=?)',
        )
        .bind(newCode, token, now, token, token, token),
      database.prepare('UPDATE rooms SET seen0=? WHERE quick=1 AND host=?').bind(now, token),
      database
        .prepare(
          'UPDATE rooms SET guest=?,seen1=? WHERE code=(SELECT code FROM rooms WHERE quick=1 AND guest IS NULL AND host<>? AND seen0>? ORDER BY seen0,code LIMIT 1) AND EXISTS(SELECT 1 FROM rooms WHERE quick=1 AND host=? AND guest IS NULL) AND NOT EXISTS(SELECT 1 FROM rooms WHERE guest=?)',
        )
        .bind(token, now, token, now - 15000, token, token),
      database
        .prepare(
          'DELETE FROM rooms WHERE quick=1 AND host=? AND guest IS NULL AND EXISTS(SELECT 1 FROM rooms WHERE guest=?)',
        )
        .bind(token, token),
      database
        .prepare('SELECT code,host,guest FROM rooms WHERE quick=1 AND (host=? OR guest=?) LIMIT 1')
        .bind(token, token),
    ]);
    const match = result.at(-1).results[0];
    if (!match)
      return reply(
        {
          error: '매칭이 취소됐어요.',
        },
        410,
      );
    return reply({
      code: match.code,
      token,
      side: Number(match.guest === token),
      matched: !!match.guest,
    });
  }
  if (action === 'create') {
    await database
      .prepare('DELETE FROM rooms WHERE max(seen0,seen1) < ?')
      .bind(now - 3600000)
      .run();
    const secret = crypto.randomUUID();
    for (let i = 0; i < 5; i++) {
      const room = newRoomCode();
      const created = await database
        .prepare('INSERT OR IGNORE INTO rooms(code,host,seen0) VALUES(?,?,?)')
        .bind(room, secret, now)
        .run();
      if (created.meta.changes)
        return reply({
          code: room,
          token: secret,
          side: 0,
        });
    }
    return reply(
      {
        error: '다시 만들어 주세요.',
      },
      409,
    );
  }
  if (!/^[A-Z2-9]{6}$/.test(code || ''))
    return reply(
      {
        error: '방 코드 여섯 자리를 확인해 주세요.',
      },
      400,
    );
  if (action === 'join') {
    const secret = crypto.randomUUID();
    const joined = await database
      .prepare('UPDATE rooms SET guest=?,seen1=? WHERE code=? AND guest IS NULL AND quick=0 AND seen0>?')
      .bind(secret, now, code, now - 45000)
      .run();
    return joined.meta.changes
      ? reply({
          code,
          token: secret,
          side: 1,
        })
      : reply(
          {
            error: '방이 가득 찼거나 코드가 만료됐어요.',
          },
          409,
        );
  }
  const room = await database.prepare('SELECT * FROM rooms WHERE code=?').bind(code).first();
  if (!room || !token || !(room.host === token || room.guest === token))
    return reply(
      {
        error: '방이 종료됐어요.',
      },
      410,
    );
  const side = Number(room.guest === token),
    other = 1 - side;
  if (action === 'leave') {
    await database.prepare('DELETE FROM rooms WHERE code=?').bind(code).run();
    return reply({});
  }
  if (room.guest && now - room['seen' + other] > 45000)
    return reply(
      {
        error: '상대 연결이 끊겼어요.',
      },
      410,
    );
  let set = ['seen' + side + '=?'],
    params = [now];
  if (action === 'ready') set.push('ready' + side + '=1');
  if (
    (action === 'pick' || action === 'lock') &&
    room.ready0 &&
    room.ready1 &&
    !room['lock' + side] &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < 8
  ) {
    set.push('pick' + side + '=?');
    params.push(value);
    // A nonzero lock records when this player confirmed, in server time.
    if (action === 'lock') {
      set.push('lock' + side + '=?');
      params.push(now);
    }
  }
  if (action === 'signal' && typeof value === 'string' && value.length < 40000) {
    set.push((side ? 'answer' : 'offer') + '=?');
    params.push(value);
  }
  if (action === 'sync' && room.lock0 && room.lock1) {
    if (side === 0) {
      if (Number.isSafeInteger(message.frame?.seq)) {
        set.push("frame=CASE WHEN coalesce(json_extract(frame,'$.seq'),0)<? THEN ? ELSE frame END");
        params.push(message.frame.seq, JSON.stringify(message.frame));
      }
      set.push('acknowledged=max(acknowledged,?)');
      params.push(Number(message.ack) || 0);
    } else if (Array.isArray(message.inputs)) {
      // Concurrent polls may arrive out of order. Retain the newest unacknowledged batch.
      const newest = message.inputs.at(-1)?.n;
      if (Number.isSafeInteger(newest)) {
        set.push("inputs=CASE WHEN coalesce(json_extract(inputs,'$[#-1].n'),0)<=? THEN ? ELSE inputs END");
        params.push(newest, JSON.stringify(message.inputs.slice(-256)));
      } else if (!message.inputs.length) {
        set.push(
          "inputs=CASE WHEN coalesce(json_extract(inputs,'$[#-1].n'),0)<=acknowledged THEN '[]' ELSE inputs END",
        );
      }
    }
  }
  const updated = await database
    .prepare('UPDATE rooms SET ' + set.join(',') + ' WHERE code=? RETURNING *')
    .bind(...params, code)
    .first();
  if (!updated)
    return reply(
      {
        error: '방이 종료됐어요.',
      },
      410,
    );
  const locked = updated.lock0 && updated.lock1;
  const draw = locked
    ? {
        index: roomNumber(code) % 5,
        elapsed: Math.max(0, Date.now() - Math.max(updated.lock0, updated.lock1)),
      }
    : null;
  return reply({
    draw,
    signal: side ? updated.offer : updated.answer,
    connected: !!updated.guest,
    ready: [!!updated.ready0, !!updated.ready1],
    pick: [updated.pick0, updated.pick1],
    locked: [!!updated.lock0, !!updated.lock1],
    frame: side && updated.frame ? JSON.parse(updated.frame) : null,
    inputs: !side && updated.inputs ? JSON.parse(updated.inputs) : [],
    ack: updated.acknowledged,
  });
}
