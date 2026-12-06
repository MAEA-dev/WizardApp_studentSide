
import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";

import { Alert } from "react-native";

import {
  DEFAULT_WIZARD_AVATAR,
  getWizardAvatarId,
} from "../constants/wizardAvatars";
import {
  DEFAULT_AURA_ID,
  DEFAULT_HAIR_ID,
  DEFAULT_ROBE_ID,
  getRobeId,
  DEFAULT_SPELLBOOK_ID,
  getAuraId,
  getHairId,
  getSpellbookId,
} from "../data/characterParts";

import { recordBattleResult } from "../services/battleStatsService";
import { playStinger } from "../services/audioService";
import { getStudentFromFirebase } from "../services/studentDataService";

import { connectToRoom } from "../components/pvp/firebaseRelay";
import {
  fresh,
  reducer,
} from "../components/pvp/battleReducer";

import { MAX_HP } from "../components/pvp/battleConstants";

const createBattleId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

const DEFAULT_STATS = {
  power: 0,
  hp: MAX_HP,
};

const normalizeStats = (stats) => {
  const hp = Number(stats?.hp);

  return {
    power: Math.max(0, Number(stats?.power) || 0),
    hp: hp > 0 ? hp : MAX_HP,
  };
};

export function usePvpSession() {
  const [phase, setPhase] = useState("lobby");
  const [status, setStatus] = useState("");
  const [surrenderPromptVisible, setSurrenderPromptVisible] = useState(false);
  const [winnerAnnouncement, setWinnerAnnouncement] = useState(null);
  const [battleResultAcknowledged, setBattleResultAcknowledged] = useState(false);
  const [roomPlayers, setRoomPlayers] = useState({});
  const [currentPlayerId, setCurrentPlayerId] = useState(null);

  const [opponentAvatarId, setOpponentAvatarId] = useState(
    DEFAULT_WIZARD_AVATAR
  );
  const [opponentHairId, setOpponentHairId] = useState(DEFAULT_HAIR_ID);
  const [opponentRobeId, setOpponentRobeId] = useState(
    DEFAULT_ROBE_ID
  );
  const [opponentAuraId, setOpponentAuraId] = useState(DEFAULT_AURA_ID);
  const [opponentSpellbookId, setOpponentSpellbookId] = useState(
    DEFAULT_SPELLBOOK_ID
  );

  const [opponentUsername, setOpponentUsername] = useState("Opponent");

  const [myStats, setMyStats] = useState(DEFAULT_STATS);
  const [opponentStats, setOpponentStats] = useState(DEFAULT_STATS);

  const myStatsRef = useRef(DEFAULT_STATS);
  const opponentStatsRef = useRef(DEFAULT_STATS);

  const [s, dispatch] = useReducer(reducer, fresh(true));
  const matchOver =
    phase === "duel" && (s.me.hp <= 0 || s.opp.hp <= 0);

  const relay = useRef(null);
  const joining = useRef(false);
  const surrendering = useRef(false);
  const joinAttempt = useRef(0);
  const completingBattle = useRef(false);

  const battleIdRef = useRef(createBattleId());
  const recordedBattleIdRef = useRef(null);


  const recordPvpResult = useCallback(
    (result, enemy = opponentUsername) => {
      const battleId = battleIdRef.current;

      if (recordedBattleIdRef.current === battleId) return;

      recordedBattleIdRef.current = battleId;
      playStinger(result === "won" ? "victory_pvp" : "defeat_pvp");

      recordBattleResult({
        result,
        enemy,
        battleType: "pvp",
        battleId,
      }).catch((error) => {
        console.error("Record PvP battle result error:", error);

        Alert.alert(
          "Battle result not saved",
          error?.message || "Your PvP result could not be saved."
        );
      });
    },
    [opponentUsername]
  );


  useEffect(() => {
    if (
      phase === "duel" &&
      (s.me.hp <= 0 || s.opp.hp <= 0)
    ) {
      setSurrenderPromptVisible(false);
      recordPvpResult(s.me.hp > 0 ? "won" : "lost");
    }
  }, [phase, s.me.hp, s.opp.hp, recordPvpResult]);

  const send = useCallback((move) => {
    relay.current?.send(move).catch((error) => {
      console.error("Unable to send PvP move:", error);

      setStatus(`Unable to send move: ${error.message}`);
    });
  }, []);

  const leave = useCallback(async () => {
    joinAttempt.current += 1;
    joining.current = false;
    setSurrenderPromptVisible(false);
    setRoomPlayers({});
    setCurrentPlayerId(null);
    setBattleResultAcknowledged(false);
    completingBattle.current = false;

    const currentRelay = relay.current;
    relay.current = null;

    setPhase("lobby");

    if (currentRelay) {
      await currentRelay.leave().catch((error) => {
        console.error("Unable to leave PvP room:", error);

        setStatus(`Unable to leave room: ${error.message}`);
      });
    }
  }, []);

  const setReady = useCallback(async (ready) => {
    const currentRelay = relay.current;

    if (!currentRelay) {
      setStatus(
        `Unable to ${ready ? "ready up" : "cancel ready"}: your room connection is unavailable.`,
      );
      return;
    }

    try {
      await currentRelay.setReady(ready);
      setStatus("");
    } catch (error) {
      console.error("Unable to update PvP readiness:", error);
      setStatus(
        `Unable to ${ready ? "ready up" : "cancel ready"}: ${error.message}`,
      );
    }
  }, []);

  const confirmBattleResult = useCallback(async () => {
    if (battleResultAcknowledged || completingBattle.current) {
      return;
    }

    const currentRelay = relay.current;
    if (!currentRelay) {
      setStatus("Unable to confirm the result: your room connection is unavailable.");
      return;
    }

    completingBattle.current = true;

    try {
      await currentRelay.acknowledgeBattleResult();
      setBattleResultAcknowledged(true);
      setStatus("");
    } catch (error) {
      console.error("Unable to confirm the PvP battle result:", error);
      setStatus(`Unable to confirm the result: ${error.message}`);
    } finally {
      completingBattle.current = false;
    }
  }, [battleResultAcknowledged]);

  const surrender = useCallback(() => {
    if (phase === "duel" && !matchOver) {
      setSurrenderPromptVisible(true);
    }
  }, [matchOver, phase]);

  const cancelSurrender = useCallback(() => {
    setSurrenderPromptVisible(false);
  }, []);

  const confirmSurrender = useCallback(async () => {
    setSurrenderPromptVisible(false);

    if (matchOver) return;

    if (surrendering.current) return;

    const currentRelay = relay.current;

    if (!currentRelay) {
      setStatus(
        "Unable to surrender: your room connection is unavailable."
      );
      return;
    }

    surrendering.current = true;

    try {
      const cleanupComplete = await currentRelay.surrender();

      if (phase === "duel") {
        recordPvpResult("lost");
      }

      if (relay.current === currentRelay) {
        relay.current = null;
      }

      joinAttempt.current += 1;
      joining.current = false;

      dispatch({
        t: "reset",
        first: true,
        myPower: myStatsRef.current.power,
        opponentPower: opponentStatsRef.current.power,
        myHP: myStatsRef.current.hp,
        opponentHP: opponentStatsRef.current.hp,
      });

      setOpponentAvatarId(DEFAULT_WIZARD_AVATAR);
      setOpponentHairId(DEFAULT_HAIR_ID);
      setOpponentRobeId(DEFAULT_ROBE_ID);
      setOpponentAuraId(DEFAULT_AURA_ID);
      setOpponentSpellbookId(DEFAULT_SPELLBOOK_ID);
      setOpponentUsername("Opponent");

      setOpponentStats(DEFAULT_STATS);
      opponentStatsRef.current = DEFAULT_STATS;
      setBattleResultAcknowledged(false);
      completingBattle.current = false;

      setPhase("lobby");
      setRoomPlayers({});
      setCurrentPlayerId(null);

      setStatus(
        cleanupComplete
          ? "You surrendered. The room is ready for a new battle."
          : "You surrendered, but some battle data could not be cleared."
      );
    } catch (error) {
      console.error("Unable to surrender from PvP room:", error);

      setStatus(`Unable to surrender: ${error.message}`);
    } finally {
      surrendering.current = false;
    }
  }, [matchOver, phase, recordPvpResult]);


  const join = useCallback(async (room) => {
    if (joining.current) return;

    if (!room.trim()) {
      setStatus("Enter the words your rival will use to join.");
      return;
    }

    joining.current = true;

    const attempt = ++joinAttempt.current;

    setStatus("Preparing arena...");
    setSurrenderPromptVisible(false);
    setRoomPlayers({});
    setCurrentPlayerId(null);
    completingBattle.current = false;

    setOpponentAvatarId(DEFAULT_WIZARD_AVATAR);
    setOpponentHairId(DEFAULT_HAIR_ID);
    setOpponentRobeId(DEFAULT_ROBE_ID);
    setOpponentAuraId(DEFAULT_AURA_ID);
    setOpponentSpellbookId(DEFAULT_SPELLBOOK_ID);
    setOpponentUsername("Opponent");

    setOpponentStats(DEFAULT_STATS);
    opponentStatsRef.current = DEFAULT_STATS;

    setPhase("wait");

    try {
      const student = await getStudentFromFirebase();

      const username = String(student.username || "").trim();

      if (!username) {
        throw new Error("Your account is missing a username.");
      }


      const playerAvatarId = getWizardAvatarId(
        student.equippedSkin
      );
      const playerHairId = getHairId(student.equippedParts?.hairId);
      const playerRobeId = getRobeId(
        student.equippedParts?.robeId
      );
      const playerAuraId = getAuraId(student.equippedParts?.auraId);
      const playerSpellbookId = getSpellbookId(
        student.equippedParts?.spellbookId
      );

   
      const playerStats = normalizeStats({
        power: student.power,
        hp: student.hp,
      });
      const gradeLevel = String(
        student.profile?.grade ??
          student.profile?.gradeLevel ??
          student.gradeLevel ??
          student.grade ??
          "",
      ).trim();

      setMyStats(playerStats);
      myStatsRef.current = playerStats;

      const currentRelay = await connectToRoom(room, {
   
        avatarId: playerAvatarId,
        hairId: playerHairId,
        robeId: playerRobeId,
        auraId: playerAuraId,
        spellbookId: playerSpellbookId,
        username,
        gradeLevel,

        stats: playerStats,

        onRoomUpdate: ({ players, playerId }) => {
          setRoomPlayers(players);
          setCurrentPlayerId(playerId);
        },

        onOpponentAvatar: (avatarId) => {
          setOpponentAvatarId(getWizardAvatarId(avatarId));
        },

        onOpponentHair: (hairId) => {
          setOpponentHairId(getHairId(hairId));
        },

        onOpponentRobe: (robeId) => {
          setOpponentRobeId(getRobeId(robeId));
        },

        onOpponentAura: (auraId) => {
          setOpponentAuraId(getAuraId(auraId));
        },

        onOpponentSpellbook: (spellbookId) => {
          setOpponentSpellbookId(getSpellbookId(spellbookId));
        },

        onOpponentUsername: setOpponentUsername,

        onOpponentStats: (stats) => {
          const normalized = normalizeStats(stats);

          setOpponentStats(normalized);
          opponentStatsRef.current = normalized;
        },

  
        onStart: ({
          first,
          avatarId,
          hairId: rivalHairId,
          robeId: rivalRobeId,
          auraId: rivalAuraId,
          spellbookId: rivalSpellbookId,
          username: rivalUsername,
          opponentStats: rivalStats,
        }) => {
          battleIdRef.current = createBattleId();
          setBattleResultAcknowledged(false);
          completingBattle.current = false;

          const enemyStats = normalizeStats(rivalStats);

          setOpponentAvatarId(getWizardAvatarId(avatarId));
          setOpponentHairId(getHairId(rivalHairId));
          setOpponentRobeId(getRobeId(rivalRobeId));
          setOpponentAuraId(getAuraId(rivalAuraId));
          setOpponentSpellbookId(getSpellbookId(rivalSpellbookId));
          setOpponentUsername(rivalUsername || "Opponent");

          setOpponentStats(enemyStats);
          opponentStatsRef.current = enemyStats;

          dispatch({
            t: "reset",
            first,
            myPower: playerStats.power,
            opponentPower: enemyStats.power,
            myHP: playerStats.hp,
            opponentHP: enemyStats.hp,
          });

          setStatus("");
          setSurrenderPromptVisible(false);
          setPhase("duel");
        },

        onWait: ({ reconnecting, battleComplete }) => {
          setBattleResultAcknowledged(false);
          completingBattle.current = false;
          setPhase("wait");

          setStatus(
            battleComplete
              ? "Duel complete. Ready up if you want a rematch."
              : reconnecting
                ? "Your rival left. Waiting for another wizard…"
                : "Your rival left the duel."
          );
        },


        onSurrender: ({
          username: rivalUsername,
          acknowledge,
        }) => {
          recordPvpResult("won", rivalUsername || "Opponent");

          relay.current = null;
          setBattleResultAcknowledged(false);
          completingBattle.current = false;
          setSurrenderPromptVisible(false);
          setRoomPlayers({});
          setCurrentPlayerId(null);

          dispatch({
            t: "reset",
            first: true,
            myPower: playerStats.power,
            opponentPower: 0,
            myHP: playerStats.hp,
            opponentHP: DEFAULT_STATS.hp,
          });

          setOpponentAvatarId(DEFAULT_WIZARD_AVATAR);
          setOpponentHairId(DEFAULT_HAIR_ID);
          setOpponentRobeId(DEFAULT_ROBE_ID);
          setOpponentAuraId(DEFAULT_AURA_ID);
          setOpponentSpellbookId(DEFAULT_SPELLBOOK_ID);
          setOpponentUsername("Opponent");

          setOpponentStats(DEFAULT_STATS);
          opponentStatsRef.current = DEFAULT_STATS;

          setPhase("lobby");

          const message = `${
            rivalUsername || "Your opponent"
          } surrendered. You win!`;

          setStatus(message);
          setWinnerAnnouncement(message);

          acknowledge().catch((error) => {
            console.error(
              "Unable to clear surrendered PvP room:",
              error
            );
          });
        },

        onDisconnectSurrender: ({ inBattle }) => {
          if (inBattle) {
            recordPvpResult("lost");
          }

          relay.current = null;
          setBattleResultAcknowledged(false);
          completingBattle.current = false;
          setSurrenderPromptVisible(false);
          setRoomPlayers({});
          setCurrentPlayerId(null);
          setOpponentAvatarId(DEFAULT_WIZARD_AVATAR);
          setOpponentHairId(DEFAULT_HAIR_ID);
          setOpponentRobeId(DEFAULT_ROBE_ID);
          setOpponentAuraId(DEFAULT_AURA_ID);
          setOpponentSpellbookId(DEFAULT_SPELLBOOK_ID);
          setOpponentUsername("Opponent");
          setOpponentStats(DEFAULT_STATS);
          opponentStatsRef.current = DEFAULT_STATS;
          setPhase("lobby");
          setStatus(
            inBattle
              ? "You disconnected during the match and surrendered."
              : "You disconnected from the room."
          );
        },


        onMove: (move) => {
          if (move.type === "play") {
            dispatch({
              t: "play",
              who: "opp",
              id: move.id,
            });
          } else if (move.type === "end") {
            dispatch({
              t: "end",
              who: "opp",
            });
          }
        },

        onError: (error) => {
          console.error("Firebase PvP relay error:", error);

          setStatus(`Firebase connection failed: ${error.message}`);

          setPhase("lobby");

          const failedRelay = relay.current;
          relay.current = null;
          setSurrenderPromptVisible(false);
          setRoomPlayers({});
          setCurrentPlayerId(null);

          failedRelay?.leave().catch((leaveError) => {
            console.error(
              "Unable to leave failed PvP room:",
              leaveError
            );
          });
        },
      });

      if (attempt !== joinAttempt.current) {
        await currentRelay.leave();
        return;
      }

      relay.current = currentRelay;
      setStatus("");
    } catch (error) {
      if (attempt !== joinAttempt.current) return;

      console.error("Unable to join PvP room:", error);

      setPhase("lobby");

      setStatus(
        error.code === "ROOM_FULL"
          ? "That room already has two wizards."
          : `Unable to join room: ${error.message}`
      );
    } finally {
      if (attempt === joinAttempt.current) {
        joining.current = false;
      }
    }
  }, [recordPvpResult]);

  const dismissWinnerAnnouncement = useCallback(() => {
    setWinnerAnnouncement(null);
  }, []);

  return {
    phase,
    matchOver,
    status,
    setStatus,
    winnerAnnouncement,
    dismissWinnerAnnouncement,
    roomPlayers,
    currentPlayerId,

    opponentAvatarId,
    opponentHairId,
    opponentRobeId,
    opponentAuraId,
    opponentSpellbookId,
    opponentUsername,

    myStats,
    opponentStats,

    s,
    dispatch,
    join,
    send,
    setReady,
    battleResultAcknowledged,
    confirmBattleResult,
    leave,
    surrender,
    surrenderPromptVisible,
    cancelSurrender,
    confirmSurrender,
  };
}
