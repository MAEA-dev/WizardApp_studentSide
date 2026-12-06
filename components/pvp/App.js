
import { useCallback, useEffect, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";

import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";

import {
  BackHandler,
  Modal,
  Text,
  View,
} from "react-native";
import { Pressable } from "../shared/AudioTouchable";

import {
  SafeAreaProvider,
  SafeAreaView,
} from "react-native-safe-area-context";

import { st } from "./PvpStyles";

import { Lobby } from "./Components/Lobby";
import { Duel } from "./Components/Duel";
import { WaitingRoom } from "./Components/WaitingRoom";

import { usePvpSession } from "../../hooks/usePvpSession";
import { playMusic, stopMusic } from "../../services/audioService";

export default function App() {
  const [room, setRoom] = useState("");
  const [exitPromptVisible, setExitPromptVisible] = useState(false);
  const router = useRouter();

  const {
    phase,
    matchOver,
    status,
    roomPlayers,
    currentPlayerId,
    battleResultAcknowledged,
    winnerAnnouncement,
    dismissWinnerAnnouncement,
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
    confirmBattleResult,
    leave,
    surrender,
    surrenderPromptVisible,
    cancelSurrender,
    confirmSurrender,
  } = usePvpSession();

  const musicId = phase === "duel" ? "bgm_pvp_duel" : "bgm_pvp_lobby";

  useEffect(() => {
    if (phase === "duel") {
      setExitPromptVisible(false);
    }
  }, [phase]);

  useFocusEffect(useCallback(() => {
    playMusic(musicId);
    return () => stopMusic(musicId);
  }, [musicId]));

  useFocusEffect(useCallback(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (phase === "duel" && !matchOver) {
          surrender();
        } else {
          setExitPromptVisible(true);
        }
        return true;
      },
    );

    return () => subscription.remove();
  }, [matchOver, phase, surrender]));

  const displayOpponentUsername = String(opponentUsername || "").replace(
    /(^|\s)\S/g,
    (character) => character.toUpperCase(),
  );

  const confirmExit = async () => {
    setExitPromptVisible(false);
    await leave();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/battle");
    }
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />

      <SafeAreaView style={st.root}>
        {/* Lobby */}
        {phase === "lobby" && (
          <Lobby
            room={room}
            setRoom={setRoom}
            status={status}
            onJoin={() => join(room)}
          />
        )}

        {/* Waiting room */}
        {phase === "wait" && (
          <WaitingRoom
            room={room}
            roomPlayers={roomPlayers}
            currentPlayerId={currentPlayerId}
            status={status}
            onReady={setReady}
          />
        )}

        {/* Duel */}
        {phase === "duel" && (
          <Duel
            s={s}
            send={send}
            dispatch={dispatch}
            matchOver={matchOver}
            onExit={() => {
              if (matchOver) {
                setExitPromptVisible(true);
              } else {
                surrender();
              }
            }}
            status={status}
            resultAcknowledged={battleResultAcknowledged}
            onConfirmResult={confirmBattleResult}
            opponentAvatarId={opponentAvatarId}
            opponentHairId={opponentHairId}
            opponentRobeId={opponentRobeId}
            opponentAuraId={opponentAuraId}
            opponentSpellbookId={opponentSpellbookId}
            opponentUsername={displayOpponentUsername}

            myStats={myStats}
            opponentStats={opponentStats}
          />
        )}

        {(phase === "lobby" || phase === "wait") && (
          <Pressable
            style={st.exitBtn}
            onPress={() => setExitPromptVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Exit PvP"
            hitSlop={8}
          >
            <Ionicons name="close" size={25} color="#FFFFFF" />
          </Pressable>
        )}

        <Modal
          visible={exitPromptVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setExitPromptVisible(false)}
        >
          <View style={st.modalBackdrop}>
            <View style={st.modalCard}>
              <Text style={st.modalTitle}>Exit PvP?</Text>
              <Text style={st.modalMessage}>
                Are you sure you want to exit this page?
              </Text>
              <View style={st.modalActions}>
                <Pressable
                  style={[st.modalButton, st.modalButtonSecondary]}
                  onPress={() => setExitPromptVisible(false)}
                >
                  <Text style={st.modalButtonSecondaryText}>Stay</Text>
                </Pressable>
                <Pressable style={st.modalButton} onPress={confirmExit}>
                  <Text style={st.modalButtonText}>Exit</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          visible={surrenderPromptVisible}
          transparent
          animationType="fade"
          onRequestClose={cancelSurrender}
        >
          <View style={st.modalBackdrop}>
            <View style={st.modalCard}>
              <Text style={st.modalTitle}>Surrender?</Text>
              <Text style={st.modalMessage}>
                Do you really want to exit? Exit means surrender.
              </Text>

              <View style={st.modalActions}>
                <Pressable
                  style={[st.modalButton, st.modalButtonSecondary]}
                  onPress={cancelSurrender}
                >
                  <Text style={st.modalButtonSecondaryText}>No</Text>
                </Pressable>
                <Pressable
                  style={st.modalButton}
                  onPress={confirmSurrender}
                >
                  <Text style={st.modalButtonText}>Yes</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          visible={!!winnerAnnouncement}
          transparent
          animationType="fade"
          onRequestClose={dismissWinnerAnnouncement}
        >
          <View style={st.modalBackdrop}>
            <View style={st.modalCard}>
              <Text style={st.modalTitle}>Victory!</Text>
              <Text style={st.modalMessage}>{winnerAnnouncement}</Text>
              <Pressable
                style={[st.modalButton, st.modalSingleButton]}
                onPress={dismissWinnerAnnouncement}
              >
                <Text style={st.modalButtonText}>OK</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

      </SafeAreaView>
    </SafeAreaProvider>
  );
}
