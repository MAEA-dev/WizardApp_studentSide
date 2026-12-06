import { ImageBackground, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "../../shared/AudioTouchable";
import { st } from "../PvpStyles";

const PLAYER_SLOTS = ["player1", "player2"];

const formatGradeLevel = (gradeLevel) => {
  const grade = String(gradeLevel || "").trim();
  if (!grade) return "Grade level not set";
  return /^grade\b/i.test(grade) ? grade : `Grade ${grade}`;
};

const capitalizeUsername = (username) =>
  String(username || "").replace(
    /(^|\s)\S/g,
    (character) => character.toUpperCase(),
  );

export function WaitingRoom({
  room,
  roomPlayers,
  currentPlayerId,
  status,
  onReady,
}) {
  const players = PLAYER_SLOTS.map((slot) => roomPlayers?.[slot] || null);
  const currentPlayer = players.find(
    (player) => player?.id === currentPlayerId,
  );
  const isReady = currentPlayer?.ready === true;
  const hasOpponent = players.filter(Boolean).length === 2;

  return (
    <ImageBackground
      source={require("../../../assets/images/battleBg.png")}
      resizeMode="cover"
      style={st.lobbyBackground}
      imageStyle={st.lobbyBackgroundImage}
    >
      <View style={[st.waitingPage, st.lobbyBackdrop]}>
        <Text style={st.lobbyLogo}>Wizard Duel</Text>

        <Text style={st.waitingRoomWords}>
          Room words: {String(room || "").trim()}
        </Text>

        <View style={st.waitingBox}>
          {players.map((player, index) => (
            <View
              key={player?.id || `empty-${index}`}
              style={[st.playerCard, !player && st.emptyPlayerCard]}
            >
              <View style={st.playerInfo}>
                <Text style={st.playerName} numberOfLines={1}>
                  {player
                    ? capitalizeUsername(player.username)
                    : "Waiting for a wizard..."}
                </Text>
                {!!player && (
                  <Text style={st.playerGrade} numberOfLines={1}>
                    {formatGradeLevel(player.gradeLevel)}
                  </Text>
                )}
              </View>
              <Ionicons
                name={player?.ready ? "checkmark-circle" : "ellipsis-horizontal-circle"}
                size={28}
                color={player?.ready ? "#55E6A5" : "#B9B0DD"}
                accessibilityLabel={player?.ready ? "Ready" : "Not ready"}
              />
            </View>
          ))}
        </View>

        <Pressable
          style={[st.btn, isReady && st.readyButton]}
          onPress={() => onReady(!isReady)}
          disabled={!currentPlayer}
          accessibilityRole="switch"
          accessibilityState={{ checked: isReady, disabled: !currentPlayer }}
          accessibilityLabel={isReady ? "Cancel Ready" : "Ready"}
        >
          <Text style={st.btnTxt}>
            {isReady ? "Cancel Ready" : "Ready"}
          </Text>
        </Pressable>

        <Text style={st.waitingHint}>
          {status ||
            (isReady
              ? "Waiting for the other wizard to ready up..."
              : hasOpponent
                ? "Both wizards must be ready to begin."
                : "Waiting for another wizard to join...")}
        </Text>
      </View>
    </ImageBackground>
  );
}
