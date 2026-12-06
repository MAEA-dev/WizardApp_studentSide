import {
  onChildAdded,
  onDisconnect,
  onValue,
  push,
  ref,
  remove,
  runTransaction,
  serverTimestamp,
} from "firebase/database";

import {
  DEFAULT_WIZARD_AVATAR,
  getWizardAvatarId,
} from "../../constants/wizardAvatars";
import {
  DEFAULT_AURA_ID,
  DEFAULT_HAIR_ID,
  DEFAULT_ROBE_ID,
  DEFAULT_SPELLBOOK_ID,
  getAuraId,
  getHairId,
  getRobeId,
  getSpellbookId,
} from "../../data/characterParts";

import { rtdb } from "../../services/firebaseConfig";

const ROOMS_PATH = "pvpRooms";
const MOVES_PATH = "pvpMoves";

const PLAYER_SLOTS = ["player1", "player2"];

const createId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

const normalizeRoom = (room) =>
  room.trim().replace(/\s+/g, " ").toLocaleLowerCase();

const toRoomKey = (room) =>
  encodeURIComponent(normalizeRoom(room)).replace(/\./g, "%2E");

const asError = (reason) =>
  reason instanceof Error ? reason : new Error(String(reason));

// Normalize player stats before saving or passing them to the opponent.
const normalizeStats = (stats) => ({
  power: Math.max(0, Number(stats?.power) || 0),
  hp: Math.max(0, Number(stats?.hp) || 0),
});

export async function connectToRoom(room, callbacks) {
  const normalizedRoom = normalizeRoom(room);

  if (!normalizedRoom) {
    throw new Error("Enter the words your rival will use to join.");
  }

  if (normalizedRoom.length > 80) {
    throw new Error("Room words must be 80 characters or fewer.");
  }

  const roomKey = toRoomKey(normalizedRoom);

  const roomRef = ref(rtdb, `${ROOMS_PATH}/${roomKey}`);
  const roomMovesRef = ref(rtdb, `${MOVES_PATH}/${roomKey}`);

  const sessionMovesRef = (id) => ref(rtdb, `${MOVES_PATH}/${roomKey}/${id}`);

  const playerId = createId();
  const avatarId = getWizardAvatarId(callbacks.avatarId);
  const hairId = getHairId(callbacks.hairId || DEFAULT_HAIR_ID);
  const robeId = getRobeId(callbacks.robeId || DEFAULT_ROBE_ID);
  const auraId = getAuraId(callbacks.auraId || DEFAULT_AURA_ID);
  const spellbookId = getSpellbookId(
    callbacks.spellbookId || DEFAULT_SPELLBOOK_ID
  );
  const username = String(callbacks.username || "").trim();

  // The player's Firestore profile stats.
  const playerStats = normalizeStats(callbacks.stats);
  const gradeLevel = String(callbacks.gradeLevel || "").trim();

  if (!username) {
    throw new Error("Your account is missing a username.");
  }

  let slot;
  let sessionId;
  let joinError = null;

  const joinResult = await runTransaction(roomRef, (current) => {
    joinError = null;

    const data = current || {};
    const players = data.players || {};

    slot = PLAYER_SLOTS.find((playerSlot) => !players[playerSlot]);

    if (!slot) {
      joinError = new Error("That room already has two wizards.");
      joinError.code = "ROOM_FULL";
      return;
    }

    const playerCount = Object.keys(players).length;

    const startNewSession =
      !current || playerCount === 0 || (data.paired && playerCount === 1);

    sessionId = startNewSession ? createId() : data.sessionId;

    const nextPlayers = {
      ...players,
      [slot]: {
        id: playerId,
        username,
        gradeLevel,
        ready: false,
        resultAcknowledged: false,
        avatarId,
        hairId,
        robeId,
        auraId,
        spellbookId,

        // Save profile stats with this player's room entry.
        stats: playerStats,
      },
    };

    return {
      sessionId,
      players: nextPlayers,
      paired: Object.keys(nextPlayers).length === 2,
      phase: "waiting",
      updatedAt: serverTimestamp(),
    };
  });

  if (joinError) {
    throw joinError;
  }

  if (!joinResult.committed) {
    throw new Error("Unable to join the room. Please try again.");
  }

  let closed = false;
  let leaving = false;
  let started = false;

  let surrenderReceived = false;

  let activeSessionId = sessionId;
  let latestPlayers = {};

  let roomUnsubscribe = () => {};
  let movesUnsubscribe = () => {};
  let connectedUnsubscribe = () => {};
  let disconnectActionQueue = Promise.resolve();
  let wasConnected = false;
  let disconnectedDuringBattle = false;

  let membershipRemoved = false;
  let lastSurrenderEventId = null;

  const cancelDisconnectAction = () => {
    disconnectActionQueue = disconnectActionQueue
      .then(() => onDisconnect(roomRef).cancel())
      .catch(() => {});
  };

  const stopListeners = () => {
    roomUnsubscribe();
    movesUnsubscribe();
    connectedUnsubscribe();

    cancelDisconnectAction();
  };

  const reportError = (reason) => {
    if (closed || leaving || surrenderReceived) {
      return;
    }

    closed = true;

    stopListeners();

    callbacks.onError?.(asError(reason));
  };

  const handleLocalDisconnectSurrender = () => {
    if (closed || leaving || surrenderReceived) {
      return;
    }

    surrenderReceived = true;
    closed = true;

    stopListeners();

    callbacks.onDisconnectSurrender?.({ inBattle: started });
  };

  const armDisconnectAction = () => {
    const rivalSlot = PLAYER_SLOTS.find((playerSlot) => playerSlot !== slot);
    const update = started
      ? {
          surrender: {
            eventId: createId(),
            sessionId: activeSessionId,
            playerId,
            username,
          },
        }
      : {
          [`players/${slot}`]: null,
          [`players/${rivalSlot}/ready`]: false,
          [`players/${rivalSlot}/resultAcknowledged`]: false,
          phase: "waiting",
        };

    const registration = disconnectActionQueue.then(() => {
      if (closed || leaving || surrenderReceived) {
        return;
      }

      return onDisconnect(roomRef).update(update);
    });

    disconnectActionQueue = registration.catch(reportError);
    return disconnectActionQueue;
  };

  connectedUnsubscribe = onValue(
    ref(rtdb, ".info/connected"),
    (snapshot) => {
      if (closed || leaving || surrenderReceived) {
        return;
      }

      if (snapshot.val() !== true) {
        if (wasConnected && started) {
          disconnectedDuringBattle = true;
        }

        wasConnected = false;
        return;
      }

      if (disconnectedDuringBattle && started) {
        disconnectedDuringBattle = false;
        handleLocalDisconnectSurrender();
        return;
      }

      disconnectedDuringBattle = false;
      wasConnected = true;
      armDisconnectAction();
    },
    reportError,
  );

  const subscribeToMoves = (currentSessionId) => {
    movesUnsubscribe();

    movesUnsubscribe = onChildAdded(
      sessionMovesRef(currentSessionId),
      (snapshot) => {
        if (closed || leaving || surrenderReceived) {
          return;
        }

        const move = snapshot.val();

        if (move && move.playerId !== playerId) {
          callbacks.onMove?.(move);
        }
      },
      reportError,
    );
  };

  const acknowledgeSurrender = async (eventId) => {
    try {
      let roomEmptied = false;

      await runTransaction(roomRef, (current) => {
        if (!current) {
          roomEmptied = true;
          return null;
        }

        if (current.surrender?.eventId === eventId) {
          roomEmptied = true;
          return null;
        }

        return;
      });

      if (roomEmptied) {
        await remove(roomMovesRef).catch((error) => {
          console.warn("PvP move cleanup warning:", error);
        });
      }
    } catch (error) {
      console.warn("PvP surrender acknowledgement warning:", error);
    }
  };

  subscribeToMoves(sessionId);

  roomUnsubscribe = onValue(
    roomRef,
    (snapshot) => {
      if (closed || leaving || surrenderReceived) {
        return;
      }

      if (!snapshot.exists()) {
        if (closed || leaving || surrenderReceived) {
          return;
        }

        reportError(new Error("You were disconnected from the room."));

        return;
      }

      const roomData = snapshot.val() || {};

      const nextSessionId = roomData.sessionId;
      const firstPlayerSlot = PLAYER_SLOTS.includes(roomData.firstPlayerSlot)
        ? roomData.firstPlayerSlot
        : "player1";
      latestPlayers = roomData.players || {};
      const roomPhase = roomData.phase === "battle" ? "battle" : "waiting";

      const surrender = roomData.surrender;

      // ---------- opponent surrender ----------

      if (
        surrender?.eventId &&
        surrender.sessionId === activeSessionId &&
        surrender.eventId !== lastSurrenderEventId
      ) {
        lastSurrenderEventId = surrender.eventId;

        surrenderReceived = true;
        closed = true;

        stopListeners();

        if (surrender.playerId === playerId) {
          callbacks.onDisconnectSurrender?.({ inBattle: started });
          return;
        }

        callbacks.onSurrender?.({
          username: surrender.username,

          acknowledge: () => acknowledgeSurrender(surrender.eventId),
        });

        return;
      }

      // ---------- verify room membership ----------

      if (latestPlayers[slot]?.id !== playerId) {
        reportError(new Error("You were disconnected from the room."));

        return;
      }

      callbacks.onRoomUpdate?.({
        players: latestPlayers,
        playerId,
        phase: roomPhase,
      });

      // ---------- detect new battle session ----------

      if (nextSessionId && nextSessionId !== activeSessionId) {
        activeSessionId = nextSessionId;
        started = false;

        armDisconnectAction();
        subscribeToMoves(activeSessionId);

        callbacks.onWait?.({
          reconnecting: true,
        });
      }

      // ---------- opponent information ----------

      const rivalSlot = PLAYER_SLOTS.find((playerSlot) => playerSlot !== slot);

      const rival = latestPlayers[rivalSlot];

      const rivalActive = Boolean(rival);

      const rivalAvatarId = getWizardAvatarId(
        rival?.avatarId || DEFAULT_WIZARD_AVATAR,
      );
      const rivalHairId = getHairId(
        rival?.hairId || DEFAULT_HAIR_ID
      );
      const rivalRobeId = getRobeId(
        rival?.robeId || DEFAULT_ROBE_ID
      );
      const rivalAuraId = getAuraId(
        rival?.auraId || DEFAULT_AURA_ID
      );
      const rivalSpellbookId = getSpellbookId(
        rival?.spellbookId || DEFAULT_SPELLBOOK_ID
      );

      const rivalUsername =
        typeof rival?.username === "string" && rival.username.trim()
          ? rival.username.trim()
          : "Opponent";

      // Read the opponent's saved profile stats.
      const rivalStats = normalizeStats(rival?.stats);

      callbacks.onOpponentAvatar?.(rivalAvatarId);
      callbacks.onOpponentHair?.(rivalHairId);
      callbacks.onOpponentRobe?.(rivalRobeId);
      callbacks.onOpponentAura?.(rivalAuraId);
      callbacks.onOpponentSpellbook?.(rivalSpellbookId);
      callbacks.onOpponentUsername?.(rivalUsername);
      callbacks.onOpponentStats?.(rivalStats);

      // ---------- battle starts ----------

      if (rivalActive && roomPhase === "battle" && !started) {
        started = true;
        const sessionToStart = activeSessionId;

        armDisconnectAction().then(() => {
          if (
            closed ||
            leaving ||
            surrenderReceived ||
            !started ||
            activeSessionId !== sessionToStart
          ) {
            return;
          }

          callbacks.onStart?.({
            first: slot === firstPlayerSlot,
            avatarId: rivalAvatarId,
            hairId: rivalHairId,
            robeId: rivalRobeId,
            auraId: rivalAuraId,
            spellbookId: rivalSpellbookId,
            username: rivalUsername,
            opponentStats: rivalStats,
          });
        });
      } else if (roomPhase !== "battle" && started) {
        started = false;
        armDisconnectAction();

        callbacks.onWait?.({
          reconnecting: false,
          battleComplete: true,
        });
      }
    },
    reportError,
  );

  // ---------- send move ----------

  const send = async (move) => {
    if (closed || leaving || surrenderReceived) {
      throw new Error("You are no longer connected to this room.");
    }

    if (!["play", "end"].includes(move?.type)) {
      throw new Error("Unsupported PvP move.");
    }

    await push(sessionMovesRef(activeSessionId), {
      type: move.type,
      ...(move.id ? { id: move.id } : {}),
      playerId,
      createdAt: serverTimestamp(),
    });
  };

  const setReady = async (ready) => {
    if (closed || leaving || surrenderReceived) {
      throw new Error("You are no longer connected to this room.");
    }

    if (typeof ready !== "boolean") {
      throw new Error("Player readiness must be true or false.");
    }

    const randomizedFirstPlayerSlot =
      Math.random() < 0.5 ? "player1" : "player2";
    let updateError = null;
    const result = await runTransaction(roomRef, (current) => {
      updateError = null;

      if (!current || current.players?.[slot]?.id !== playerId) {
        updateError = new Error("You are no longer a member of this room.");
        return;
      }

      if (current.phase === "battle") {
        updateError = new Error("This duel has already started.");
        return;
      }

      const players = {
        ...(current.players || {}),
        [slot]: {
          ...current.players[slot],
          ready,
          resultAcknowledged: false,
        },
      };
      const bothReady = ready && PLAYER_SLOTS.every(
        (playerSlot) => players[playerSlot]?.ready === true,
      );

      return {
        ...current,
        players,
        paired: PLAYER_SLOTS.every((playerSlot) => Boolean(players[playerSlot])),
        phase: bothReady ? "battle" : "waiting",
        sessionId: bothReady ? createId() : current.sessionId,
        firstPlayerSlot: bothReady ? randomizedFirstPlayerSlot : null,
        updatedAt: serverTimestamp(),
      };
    });

    if (updateError) {
      throw updateError;
    }

    if (!result.committed) {
      throw new Error("Unable to mark yourself ready. Please try again.");
    }
  };

  const acknowledgeBattleResult = async () => {
    if (closed || leaving || surrenderReceived) {
      throw new Error("You are no longer connected to this room.");
    }

    const completedSessionId = activeSessionId;
    let updateError = null;
    let battleCompleted = false;
    const result = await runTransaction(roomRef, (current) => {
      updateError = null;
      battleCompleted = false;

      if (!current || current.sessionId !== completedSessionId) {
        return;
      }

      if (current.phase !== "battle") {
        return;
      }

      if (current.players?.[slot]?.id !== playerId) {
        updateError = new Error("You are no longer a member of this room.");
        return;
      }

      const players = {
        ...(current.players || {}),
        [slot]: {
          ...current.players[slot],
          resultAcknowledged: true,
        },
      };
      battleCompleted = PLAYER_SLOTS.every(
        (playerSlot) => players[playerSlot]?.resultAcknowledged === true,
      );

      const nextPlayers = battleCompleted
        ? Object.fromEntries(
            Object.entries(players).map(([playerSlot, player]) => [
              playerSlot,
              {
                ...player,
                ready: false,
                resultAcknowledged: false,
              },
            ]),
          )
        : players;

      return {
        ...current,
        players: nextPlayers,
        phase: battleCompleted ? "waiting" : "battle",
        firstPlayerSlot: battleCompleted ? null : current.firstPlayerSlot,
        updatedAt: serverTimestamp(),
      };
    });

    if (updateError) {
      throw updateError;
    }

    if (!result.committed) {
      const currentRoom = result.snapshot.val();
      if (
        currentRoom?.sessionId === completedSessionId &&
        currentRoom.phase === "waiting"
      ) {
        return;
      }

      throw new Error("Unable to confirm the battle result. Please try again.");
    }

    if (battleCompleted) {
      await remove(sessionMovesRef(completedSessionId)).catch((error) => {
        console.warn("Unable to clear completed PvP battle data:", error);
      });
    }
  };

  // ---------- leave room ----------

  const leave = async () => {
    leaving = true;

    if (!closed) {
      closed = true;
      stopListeners();
    }

    if (membershipRemoved) return;

    membershipRemoved = true;

    let shouldClearMoves = false;

    await runTransaction(roomRef, (current) => {
      if (!current) {
        return null;
      }

      const players = {
        ...(current.players || {}),
      };

      if (players[slot]?.id !== playerId) {
        return;
      }

      delete players[slot];
      Object.keys(players).forEach((playerSlot) => {
        players[playerSlot] = {
          ...players[playerSlot],
          ready: false,
          resultAcknowledged: false,
        };
      });

      shouldClearMoves = true;

      if (Object.keys(players).length === 0) {
        return null;
      }

      return {
        sessionId: createId(),
        players,
        paired: false,
        phase: "waiting",
        firstPlayerSlot: null,
        updatedAt: serverTimestamp(),
      };
    });

    if (shouldClearMoves) {
      await remove(roomMovesRef).catch((error) => {
        console.error("Unable to clear PvP moves:", error);
      });
    }
  };

  // ---------- surrender ----------

  const surrender = async () => {
    if (closed || leaving) {
      throw new Error("You are no longer connected to this room.");
    }

    leaving = true;

    const eventId = createId();
    const surrenderedSessionId = activeSessionId;

    let roomSeen = false;
    let failure = null;

    try {
      await runTransaction(roomRef, (current) => {
        if (current === null) {
          return null;
        }

        roomSeen = true;
        failure = null;

        if (current.players?.[slot]?.id !== playerId) {
          failure = "You are no longer a member of this battle room.";

          return;
        }

        // Preserve players so the opponent can receive surrender.
        return {
          ...current,

          sessionId: createId(),
          paired: false,
          phase: "waiting",
          firstPlayerSlot: null,

          surrender: {
            eventId,
            sessionId: surrenderedSessionId,
            playerId,
            username,
          },

          updatedAt: serverTimestamp(),
        };
      });

      if (!roomSeen) {
        throw new Error("The battle room is no longer available.");
      }

      if (failure) {
        throw new Error(failure);
      }
    } catch (error) {
      leaving = false;
      throw error;
    }

    closed = true;

    stopListeners();

    try {
      await remove(sessionMovesRef(surrenderedSessionId));

      return true;
    } catch (error) {
      console.warn("Unable to clear surrendered PvP battle data:", error);

      return false;
    }
  };

  return {
    send,
    setReady,
    acknowledgeBattleResult,
    leave,
    surrender,
  };
}
