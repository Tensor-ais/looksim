/**
 * 온라인 매칭과 상태 전송.
 * @namespace online
 */
/**
 * 로비 세션과 전투 통신 리스너를 초기화한다.
 * @name initializeNetwork
 * @memberof online
 * @static
 * @function
 * @returns {void} 별도의 반환값 없음
 * @throws {Error} 직접 발생시키는 예외는 없다.
 */
(() => {
  let difficulty = 'hard';
  let randomCPU = false,
    pickSide = 'local',
    remoteLocked = false,
    localLocked = false;
  /**
   * 현재 난이도와 캐릭터로 CPU 선택 화면을 연다.
   * @name selectAI
   * @memberof online
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function selectAI() {
    ArcadeMenu.select(localPick, remotePick, pickSide !== 'local', pickSide === 'ready', 'CPU', {
      side: pickSide,
      random: randomCPU,
    });
  }
  let room = null,
    mode = 'home',
    localPick = 0,
    remotePick = 1,
    inMatch = false;
  let latestFrame = null,
    pending = [],
    sequence = 0,
    acknowledged = 0,
    timer = 0,
    epoch = 0;
  let commands = Promise.resolve(),
    opening = false,
    quickToken = null;
  /**
   * 방 API에 JSON 명령을 보내고 응답을 확인한다.
   * @name request
   * @memberof online
   * @static
   * @function
   * @param {Object} data - 전달받은 상태 또는 API 요청 데이터
   * @returns {Promise.<Object>} 결과 데이터
   * @throws {Error} 응답이 실패하면 서버 메시지를 담은 오류를 던진다. 통신 중단 시 요청이 거부된다.
   */
  async function request(data) {
    const response = await fetch('/api/room', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(8000),
    });
    const result = await response.json();
    if (!response.ok)
      throw Object.assign(new Error(result.error || '연결에 실패했어요.'), {
        status: response.status,
      });
    return result;
  }
  /**
   * 통신과 매칭을 종료하고 메인 화면으로 돌아간다.
   * @name home
   * @memberof online
   * @static
   * @function
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function home() {
    window.Arenas?.reset();
    const canceled = quickToken;
    quickToken = null;
    localLocked = false;
    if (canceled)
      request({
        action: 'quickCancel',
        token: canceled,
      }).catch(
        /**
         * 빠른 매칭 취소 실패가 메뉴 복귀를 막지 않게 한다.
         * @name ignoreCancelFailure
         * @memberof online
         * @static
         * @function
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        () => {},
      );
    const former = room;
    channel?.close();
    peer?.close();
    peer = channel = frames = null;
    epoch++;
    clearTimeout(timer);
    room = null;
    opening = false;
    inMatch = false;
    mode = 'home';
    latestFrame = null;
    pending = [];
    acknowledged = sequence = 0;
    relayTime = 0;
    stopFight();
    playing = training = false;
    el('tools').hidden = true;
    el('train').disabled = false;
    el('train').textContent = '훈련장';
    document.querySelector('.right i').textContent = 'CPU';
    document.querySelector('.location').textContent = '◆　STAGE 01　/　서울 뒷골목';
    document.querySelectorAll('.card').forEach(
      /**
       * 캐릭터 카드를 다시 활성화한다.
       * @name enableCard
       * @memberof online
       * @static
       * @function
       * @param {HTMLElement} card - 캐릭터 카드
       * @returns {boolean} 조건의 충족 여부
       * @throws {Error} 직접 발생시키는 예외는 없다.
       */
      (card) => (card.disabled = false),
    );
    document.body.classList.remove('online-fight');
    choose(selected);
    ArcadeMenu.home();
    if (former)
      request({
        ...former,
        action: 'leave',
      }).catch(
        /**
         * 이전 방의 종료 요청 실패를 무시한다.
         * @name ignoreExitFailure
         * @memberof online
         * @static
         * @function
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        () => {},
      );
  }
  /**
   * 현재 탐색 세션에 상대가 배정될 때까지 재시도한다.
   * @name searchQuick
   * @memberof online
   * @static
   * @function
   * @param {number} ticket - 비동기 결과 유효성을 확인하는 세션 번호
   * @param {string} token - 빠른 대전 요청 식별자
   * @returns {Promise.<void>} 비동기 처리 완료
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  async function searchQuick(ticket, token) {
    if (ticket !== epoch || quickToken !== token) return;
    try {
      const match = await request({
        action: 'quick',
        token,
      });
      if (ticket !== epoch || quickToken !== token) {
        request({
          action: 'quickCancel',
          token,
        }).catch(
          /**
           * 만료된 탐색의 취소 실패를 무시한다.
           * @name ignoreStaleCancel
           * @memberof online
           * @static
           * @function
           * @returns {void} 별도의 반환값 없음
           * @throws {Error} 직접 발생시키는 예외는 없다.
           */
          () => {},
        );
        return;
      }
      if (match.matched) {
        quickToken = null;
        localLocked = false;
        room = match;
        mode = 'selection';
        localPick = selected;
        remotePick = null;
        failedSince = 0;
        ArcadeMenu.select(localPick, remotePick, false, false);
        poll(ticket);
        return;
      }
      timer = setTimeout(
        /**
         * 다음 빠른 매칭 조회를 예약 시점에 실행한다.
         * @name retryQuickMatch
         * @memberof online
         * @static
         * @function
         * @returns {Promise.<void>} 조회 완료
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        () => searchQuick(ticket, token),
        700,
      );
    } catch (err) {
      if (ticket !== epoch) return;
      home();
      ArcadeMenu.error(err.message);
    }
  }
  /**
   * 방 상태에 따라 로비와 선택창 및 맵 추첨을 전환한다.
   * @name enter
   * @memberof online
   * @static
   * @function
   * @param {Object} state - 서버에서 받은 대기실 상태
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function enter(state) {
    if (inMatch || mode === 'draw') return;
    const side = room.side,
      other = 1 - side;
    if (!state.ready.every(Boolean)) {
      ArcadeMenu.lobby(room.code, state.ready, side, state.connected);
      return;
    }
    if (!state.locked.every(Boolean)) {
      if (mode !== 'selection') {
        mode = 'selection';
        localPick = state.pick[side] ?? 0;
      }
      remotePick = state.pick[other];
      remoteLocked = state.locked[other];
      localLocked ||= state.locked[side];
      ArcadeMenu.select(localPick, remotePick, localLocked, state.locked[other]);
      return;
    }
    /**
     * 추첨이 끝난 현재 세션에서만 온라인 경기를 시작한다.
     * @name begin
     * @memberof online
     * @static
     * @function
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    const begin = () => {
      inMatch = true;
      mode = 'online';
      startOnline(state, side, other);
      // Drop the lobby polling delay as soon as the first fight frame is ready.
      if (timer) {
        clearTimeout(timer);
        poll(epoch);
      }
    };
    ArcadeMenu.hide();
    mode = 'draw';
    if (window.Arenas) window.Arenas.roll(begin, state.draw);
    else begin();
  }
  /**
   * 두 선수의 선택을 적용하고 로컬 역할에 맞춰 경기를 연다.
   * @name startOnline
   * @memberof online
   * @static
   * @function
   * @param {Object} state - 서버에서 받은 대기실 상태
   * @param {number} side - 현재 참가자 쪽 번호
   * @param {number} other - 상대 참가자 순서
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function startOnline(state, side, other) {
    choose(state.pick[side]);
    opponent = state.pick[other];
    drawPortrait(el('face2'), opponent);
    el('p2').textContent = fighters[opponent][0];
    document.documentElement.style.setProperty('--enemy', fighterColors[opponent]);
    document.querySelector('.right i').textContent = '2P';
    el('go').textContent = '방 나가기';
    document.body.classList.add('online-fight');
    playing = true;
    startNetFight(selected, opponent, side === 0);
  }
  let peer = null,
    channel = null,
    frames = null,
    signalBusy = false;
  /**
   * 데이터 채널에 현재 세션의 메시지 처리기를 연결한다.
   * @name wire
   * @memberof online
   * @static
   * @function
   * @param {RTCDataChannel} channelToUse - 브라우저 간 데이터 채널
   * @param {number} ticket - 비동기 결과 유효성을 확인하는 세션 번호
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function wire(channelToUse, ticket) {
    if (ticket !== epoch) {
      channelToUse.close();
      return;
    }
    if (channelToUse.label === 'frames') frames = channelToUse;
    else channel = channelToUse;
    /**
     * 채널 메시지를 해석해 입력 또는 프레임으로 전달한다.
     * @name receiveDataMessage
     * @memberof online
     * @static
     * @function
     * @param {MessageEvent} event - 데이터 채널에서 받은 패킷
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    channelToUse.onmessage = (event) => {
      if (ticket !== epoch || !inMatch) return;
      const { type, payload } = JSON.parse(event.data);
      if (room.side === 1 && type === 'frame') receiveNetFrame(payload);
      if (room.side === 0 && type === 'input') receiveNetInput(payload);
    };
  }
  /**
   * 두 브라우저 사이에서 연결 제안과 응답을 교환한다.
   * @name negotiate
   * @memberof online
   * @static
   * @function
   * @param {(string|null)} incoming - 상대가 보낸 연결 협상 정보
   * @param {number} ticket - 비동기 결과 유효성을 확인하는 세션 번호
   * @returns {Promise.<void>} 비동기 처리 완료
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  async function negotiate(incoming, ticket) {
    if (signalBusy || !window.RTCPeerConnection || peer?.remoteDescription) return;
    const host = room.side === 0;
    if (!incoming && (!host || peer)) return;
    signalBusy = true;
    try {
      if (!peer) {
        peer = new RTCPeerConnection({
          iceServers: [
            {
              urls: 'stun:stun.l.google.com:19302',
            },
          ],
        });
        /**
         * 상대가 연 데이터 채널을 세션에 연결한다.
         * @name acceptChannel
         * @memberof online
         * @static
         * @function
         * @param {RTCDataChannelEvent} e - 채널 생성 이벤트
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        peer.ondatachannel = (e) => wire(e.channel, ticket);
        if (host) {
          wire(peer.createDataChannel('fight'), ticket);
          wire(
            peer.createDataChannel('frames', {
              ordered: false,
              maxRetransmits: 0,
            }),
            ticket,
          );
        }
      }
      const pc = peer;
      if (incoming)
        await pc.setRemoteDescription({
          type: host ? 'answer' : 'offer',
          sdp: incoming,
        });
      if (host && incoming) return;
      await pc.setLocalDescription(host ? await pc.createOffer() : await pc.createAnswer());
      if (pc.iceGatheringState !== 'complete')
        await new Promise(
          /**
           * ICE 후보 수집 완료 또는 제한 시간까지 기다린다.
           * @name waitForIce
           * @memberof online
           * @static
           * @function
           * @param {Function} resolve - 비동기 대기 완료 함수
           * @returns {void} 별도의 반환값 없음
           * @throws {Error} 직접 발생시키는 예외는 없다.
           */
          (resolve) => {
            const timeout = setTimeout(resolve, 2500);
            /**
             * 후보 수집 완료 시 타이머를 취소하고 대기를 해제한다.
             * @name finishGathering
             * @memberof online
             * @static
             * @function
             * @returns {void} 별도의 반환값 없음
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            pc.onicegatheringstatechange = () => {
              if (pc.iceGatheringState === 'complete') {
                clearTimeout(timeout);
                resolve();
              }
            };
          },
        );
      if (ticket === epoch)
        await request({
          ...room,
          action: 'signal',
          value: pc.localDescription.sdp,
        });
    } catch {
      /* HTTP relay remains available when direct connection is unavailable. */
    } finally {
      signalBusy = false;
    }
  }
  // A second, bounded lane fills long gaps on high-latency relays.
  // The host acknowledges each input once, even if two responses cross.
  let expressTicket = null,
    relayTime = 0,
    failedSince = 0;
  /**
   * 방장 프레임과 확인 순번 또는 참가자의 대기 입력을 방 서버에 보낸다.
   * @name syncRoom
   * @memberof online
   * @static
   * @function
   * @returns {Promise.<Object>} 방의 최신 상태
   * @throws {Error} 네트워크 또는 방 API 요청 실패 시 반환한 프로미스가 거부된다.
   */
  function syncRoom() {
    return request({
      ...room,
      action: 'sync',
      frame: room.side === 0 ? latestFrame : null,
      ack: acknowledged,
      inputs: pending,
    });
  }
  /**
   * 확인된 입력을 제거하고 새 프레임 또는 중복되지 않은 입력을 적용한다.
   * @name applySync
   * @memberof online
   * @static
   * @function
   * @param {Object} state - 서버에서 받은 대기실 상태
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  function applySync(state) {
    if (room.side === 1) {
      pending = pending.filter(
        /**
         * 아직 방장이 확인하지 않은 입력만 남긴다.
         * @name needsResend
         * @memberof online
         * @static
         * @function
         * @param {Object} pendingInput - 입력 순번을 포함한 대기 항목
         * @returns {boolean} 조건의 충족 여부
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (pendingInput) => pendingInput.n > state.ack,
      );
      if (state.frame) receiveNetFrame(state.frame);
    } else
      for (const item of state.inputs) {
        if (item.n <= acknowledged) continue;
        receiveNetInput(item.payload);
        acknowledged = item.n;
      }
  }
  /**
   * 직접 연결이 끊긴 동안 일반 조회 사이에 추가 동기화 요청을 한 번씩 보낸다.
   * @name extraSync
   * @memberof online
   * @static
   * @function
   * @param {number} ticket - 비동기 결과 유효성을 확인하는 세션 번호
   * @returns {Promise.<void>} 비동기 처리 완료
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  async function extraSync(ticket) {
    if (ticket !== epoch || !room || !inMatch || expressTicket === ticket || channel?.readyState === 'open')
      return;
    expressTicket = ticket;
    const through = sequence;
    try {
      const state = await syncRoom();
      if (ticket === epoch && inMatch) applySync(state);
    } catch {
      /* The primary poll handles retries and disconnects. */
    } finally {
      if (expressTicket === ticket) expressTicket = null;
      if (ticket === epoch && sequence > through && pending.length) extraSync(ticket);
    }
  }
  // Reserve at most one concurrent relay request for an attack or impact.
  // The regular snapshot lane still delivers intervening combo inputs.
  let urgentTicket = null;
  /**
   * 공격이나 피격 이벤트의 중계 요청을 일반 상태 조회보다 우선 처리한다.
   * @name sendCombatEvent
   * @memberof online
   * @static
   * @function
   * @param {number} ticket - 비동기 결과 유효성을 확인하는 세션 번호
   * @returns {Promise.<void>} 비동기 처리 완료
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  async function sendCombatEvent(ticket) {
    if (!room || !inMatch || urgentTicket === ticket) return;
    urgentTicket = ticket;
    try {
      const state = await syncRoom();
      if (ticket === epoch && inMatch) applySync(state);
    } catch {
      /* Pending inputs remain queued for the next normal poll. */
    } finally {
      if (urgentTicket === ticket) urgentTicket = null;
    }
  }
  /**
   * 방 상태를 가져와 재전송 대기열과 화면을 갱신한다.
   * @name poll
   * @memberof online
   * @static
   * @function
   * @param {number} ticket - 비동기 결과 유효성을 확인하는 세션 번호
   * @returns {Promise.<void>} 비동기 처리 완료
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  async function poll(ticket) {
    if (!room || ticket !== epoch) return;
    timer = 0;
    const start = performance.now();
    const relay = inMatch && channel?.readyState !== 'open';
    const midway =
      relay && relayTime >= 80
        ? setTimeout(
            /**
             * 지연이 큰 중계 연결의 다음 정기 조회 전에 보조 동기화를 실행한다.
             * @name syncBetweenPolls
             * @memberof online
             * @static
             * @function
             * @returns {Promise.<void>} 보조 동기화 완료
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            () => extraSync(ticket),
            Math.min(250, relayTime / 2 + 4),
          )
        : 0;
    try {
      const state = await syncRoom();
      if (ticket !== epoch) return;
      if (relay) relayTime = performance.now() - start;
      failedSince = 0;
      enter(state);
      if (state.connected) negotiate(state.signal, ticket);
      if (inMatch) applySync(state);
    } catch (err) {
      if (ticket !== epoch) return;
      failedSince ||= Date.now();
      if (err.status === 410 || Date.now() - failedSince > 15000) {
        home();
        ArcadeMenu.error(err.message);
        return;
      }
    } finally {
      if (midway) clearTimeout(midway);
    }
    if (ticket === epoch)
      timer = setTimeout(
        /**
         * 다음 상태 조회를 실행한다.
         * @name schedulePoll
         * @memberof online
         * @static
         * @function
         * @returns {Promise.<void>} 조회 완료
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        () => poll(ticket),
        inMatch ? (channel?.readyState === 'open' ? 1200 : 8) : 420,
      );
  }
  /**
   * 전송 경로와 메시지 종류에 맞춰 입력 또는 화면을 전달한다.
   * @name sendNet
   * @memberof online
   * @static
   * @function
   * @param {string} type - 처리할 동작이나 메시지의 종류
   * @param {Object} payload - 메시지 본문
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.sendNet = (type, payload) => {
    // Send the first attack pose and new impact events without waiting for
    // the regular relay interval. Sequence checks discard stale responses.
    const impact =
      type === 'frame' &&
      latestFrame &&
      payload.accents.some(
        /**
         * 신규 타격 연출인지 판별한다.
         * @name isNewImpact
         * @memberof online
         * @static
         * @function
         * @param {Object} impactEffect - 현재 타격 효과
         * @returns {boolean} 조건의 충족 여부
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (impactEffect) =>
          !latestFrame.accents.some(
            /**
             * 직전 프레임에도 같은 일련번호의 타격 연출이 있었는지 확인한다.
             * @name hasMatchingSerial
             * @memberof online
             * @static
             * @function
             * @param {Object} previousEffect - 앞 프레임의 타격 효과
             * @returns {boolean} 조건의 충족 여부
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            (previousEffect) => previousEffect.serial === impactEffect.serial,
          ),
      );
    const slip =
      type === 'frame' &&
      latestFrame &&
      payload.state.some(
        /**
         * 이진성의 위빙이 시작된 프레임인지 확인한다.
         * @name startsWeave
         * @memberof online
         * @static
         * @function
         * @param {Object} fighterState - 동작을 처리할 파이터의 현재 상태
         * @param {number} fighterIndex - 처리 중인 항목의 순서
         * @returns {boolean} 조건의 충족 여부
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (fighterState, fighterIndex) =>
          fighterState.id === 1 && fighterState.weave > 0 && !(latestFrame.state[fighterIndex].weave > 0),
      );
    const important =
      type === 'frame' &&
      latestFrame &&
      (payload.state.some(
        /**
         * 공격의 입력 순번이나 기술 슬롯이 바뀌었는지 검사한다.
         * @name startsNewMove
         * @memberof online
         * @static
         * @function
         * @param {Object} fighterState - 동작을 처리할 파이터의 현재 상태
         * @param {number} fighterIndex - 처리 중인 항목의 순서
         * @returns {boolean} 조건의 충족 여부
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (fighterState, fighterIndex) =>
          fighterState.move &&
          (!latestFrame.state[fighterIndex].move ||
            fighterState.move.sourceSeq !== latestFrame.state[fighterIndex].move.sourceSeq ||
            fighterState.move.slot !== latestFrame.state[fighterIndex].move.slot),
      ) ||
        slip ||
        impact);
    const snapshot = type === 'frame' && !payload.finished && !important;
    const transport = snapshot && frames?.readyState === 'open' ? frames : channel;
    if (transport?.readyState === 'open' && (!snapshot || transport.bufferedAmount < 4096)) {
      try {
        transport.send(
          JSON.stringify({
            type,
            payload,
          }),
        );
      } catch {}
    }
    if (type === 'frame') {
      latestFrame = payload;
      if (important && channel?.readyState !== 'open') {
        if (impact || slip) sendCombatEvent(epoch);
        else extraSync(epoch);
      }
    }
    if (type === 'input') {
      pending.push({
        n: ++sequence,
        payload,
      });
      if (channel?.readyState !== 'open') {
        if (timer) {
          clearTimeout(timer);
          poll(epoch);
        } else if (/^Key[QWED]$/.test(payload.pressed) && urgentTicket !== epoch) sendCombatEvent(epoch);
        else extraSync(epoch);
      }
    }
  };
  /**
   * 메뉴 명령에 따라 방 생성과 입장 및 선택을 처리한다.
   * @name arcadeAction
   * @memberof online
   * @static
   * @function
   * @param {string} action - 메뉴 동작 코드
   * @param {*} value - 명령에 따른 선택값
   * @returns {Promise.<void>} 비동기 처리 완료
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.arcadeAction = async (action, value) => {
    if (action === 'leave') {
      home();
      return;
    }
    if (mode === 'draw') return;
    if (action === 'quick') {
      if (quickToken || room || opening) return;
      quickToken = crypto.randomUUID();
      mode = 'searching';
      ArcadeMenu.searching();
      searchQuick(++epoch, quickToken);
      return;
    }
    if (action === 'ai') {
      mode = 'ai-setup';
      ArcadeMenu.aiSetup(difficulty, randomCPU);
      return;
    }
    if (action === 'training') {
      mode = 'training';
      ArcadeMenu.hide();
      if (!training) togglePractice();
      return;
    }
    if (mode === 'ai-setup') {
      if (action === 'difficulty') difficulty = value;
      if (action === 'random') randomCPU = value;
      if (action === 'aiStart') {
        mode = 'ai';
        pickSide = 'local';
        localPick = selected;
        remotePick = null;
        selectAI();
      }
      return;
    }
    if (mode === 'ai') {
      if (action === 'aiBack') {
        if (pickSide === 'local') {
          mode = 'ai-setup';
          ArcadeMenu.aiSetup(difficulty, randomCPU);
          return;
        }
        pickSide = 'local';
        remotePick = null;
      } else if (action === 'pick' && pickSide === 'local') localPick = value;
      else if (action === 'cpuPick' && pickSide === 'cpu') remotePick = value;
      else if (action === 'lock') {
        if (pickSide === 'local') {
          remotePick = randomCPU
            ? Math.floor(Math.random() * fighters.length)
            : (localPick + 1) % fighters.length;
          pickSide = randomCPU ? 'ready' : 'cpu';
        } else if (pickSide === 'cpu') pickSide = 'ready';
        else {
          mode = 'draw';
          ArcadeMenu.hide();
          window.Arenas.roll(
            /**
             * 맵이 확정되면 선택한 난이도로 CPU 대전을 연다.
             * @name beginCpuFight
             * @memberof online
             * @static
             * @function
             * @returns {void} 별도의 반환값 없음
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            () => {
              mode = 'fight';
              aiDifficulty = difficulty;
              choose(localPick, remotePick);
              el('go').click();
            },
          );
          return;
        }
      }
      selectAI();
      return;
    }
    if (action === 'join' || action === 'create') {
      if (opening || room) return;
      opening = true;
      const ticket = ++epoch;
      try {
        const joined = await request({
          action,
          code: String(value || '')
            .trim()
            .toUpperCase(),
        });
        if (ticket !== epoch) {
          request({
            ...joined,
            action: 'leave',
          }).catch(
            /**
             * 만료된 참가 요청의 방 정리 실패를 무시한다.
             * @name ignoreLateExit
             * @memberof online
             * @static
             * @function
             * @returns {void} 별도의 반환값 없음
             * @throws {Error} 직접 발생시키는 예외는 없다.
             */
            () => {},
          );
          return;
        }
        room = joined;
        mode = 'lobby';
        failedSince = 0;
        ArcadeMenu.lobby(room.code, [false, false], room.side, room.side === 1);
        poll(ticket);
      } catch (err) {
        if (ticket === epoch) ArcadeMenu.error(err.message);
      } finally {
        if (ticket === epoch) opening = false;
      }
      return;
    }
    if (!room) return;
    if ((action === 'pick' || action === 'lock') && (localLocked || inMatch)) return;
    if (action === 'lock') {
      localLocked = true;
      ArcadeMenu.select(localPick, remotePick, true, remoteLocked);
    }
    if (action === 'pick') {
      localPick = value;
      ArcadeMenu.select(localPick, remotePick, false, remoteLocked);
    }
    const data = {
        ...room,
        action,
        value: localPick,
      },
      ticket = epoch;
    commands = commands
      .then(
        /**
         * 현재 세션에 속한 명령만 순차적으로 전송한다.
         * @name sendCurrentCommand
         * @memberof online
         * @static
         * @function
         * @returns {Promise.<void>} 비동기 처리 완료
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        async () => {
          if (ticket === epoch) await request(data);
        },
      )
      .catch(
        /**
         * 명령 전송 오류를 현재 세션에 표시한다.
         * @name showCommandError
         * @memberof online
         * @static
         * @function
         * @param {Error} err - 명령 수행 중 발생한 오류
         * @returns {void} 별도의 반환값 없음
         * @throws {Error} 직접 발생시키는 예외는 없다.
         */
        (err) => {
          if (ticket !== epoch) return;
          if (action === 'lock') {
            localLocked = false;
            ArcadeMenu.select(localPick, remotePick, false, remoteLocked);
          }
          ArcadeMenu.error(err.message);
        },
      );
  };
  el('mainMenu').onclick = home;
  el('go').addEventListener(
    'click',
    /**
     * 온라인 경기 도중 일반 시작 버튼을 방 나가기로 처리한다.
     * @name leaveOnlineFight
     * @memberof online
     * @static
     * @function
     * @param {Event} e - 수신 이벤트
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    (e) => {
      if (inMatch) {
        e.stopImmediatePropagation();
        home();
      }
    },
    true,
  );
  const finish = window.finishFight;
  /**
   * 기존 종료 처리 후 온라인 경기의 나가기 버튼을 복구한다.
   * @name finishFight
   * @memberof online
   * @static
   * @function
   * @param {boolean} won - 로컬 플레이어 승리 여부
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.finishFight = (won) => {
    if (mode === 'fight') {
      queueMicrotask(home);
      return;
    }
    finish(won);
    if (inMatch) el('go').textContent = '방 나가기';
  };
  const hud = window.updateHUD;
  /**
   * 기본 상태 표시를 갱신하고 온라인 점수 문구를 적용한다.
   * @name updateHUD
   * @memberof online
   * @static
   * @function
   * @param {...*} args - 기존 함수에 순서대로 전달할 인자
   * @returns {void} 별도의 반환값 없음
   * @throws {Error} 직접 발생시키는 예외는 없다.
   */
  window.updateHUD = (...args) => {
    hud(...args);
    if (inMatch) el('score').textContent = '1P　' + args[3] + '　:　' + args[4] + '　2P';
  };
  window.addEventListener(
    'pagehide',
    /**
     * 페이지를 떠날 때 매칭 취소와 방 나가기 신호를 보낸다.
     * @name handlePageHide
     * @memberof online
     * @static
     * @function
     * @returns {void} 별도의 반환값 없음
     * @throws {Error} 직접 발생시키는 예외는 없다.
     */
    () => {
      if (quickToken)
        navigator.sendBeacon(
          '/api/room',
          JSON.stringify({
            action: 'quickCancel',
            token: quickToken,
          }),
        );
      if (room)
        navigator.sendBeacon(
          '/api/room',
          JSON.stringify({
            ...room,
            action: 'leave',
          }),
        );
    },
  );
})();
