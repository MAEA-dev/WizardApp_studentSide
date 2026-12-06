
import { useEffect, useRef, useState } from "react";

import {
  Animated,
  Text,
  View,
  ImageBackground,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "../../shared/AudioTouchable";

import { st } from "../PvpStyles";
import { Wizard } from "./Wizard";
import { Stats } from "./PlayerStats";
import { Book } from "./Spellbook";
import { DamageFlash } from "../Animation/DamageFlash";
import { CARD_AUDIO } from "../../../constants/audioManifest";
import { playSfx } from "../../../services/audioService";
import {
  effectsByCardId,
} from "../Animation/effects";
import { skillEffects } from "../../../data/skillEffects";
import { CARDS } from "../battleConstants";

export function Duel({
  s,
  send,
  dispatch,
  matchOver,
  onExit,
  status,
  resultAcknowledged,
  onConfirmResult,
  opponentAvatarId,
  opponentHairId,
  opponentRobeId,
  opponentAuraId,
  opponentSpellbookId,
  opponentUsername,
}) {
  const { height, width } = useWindowDimensions();

  const [hideOpponent, setHideOpponent] = useState(false);

  const lastEffect = s.lastEffect;

  const [damageFlashHits, setDamageFlashHits] = useState(0);
  const [flashType, setFlashType] = useState("damage");
  const [spellFlashKey, setSpellFlashKey] = useState(null);

  const [bookShakeHits, setBookShakeHits] = useState(0);

  const moveNoticeOpacity = useRef(new Animated.Value(0)).current;
  const moveNoticeScale = useRef(new Animated.Value(0.75)).current;
  const moveNoticeTranslateY = useRef(new Animated.Value(0)).current;

  const previousEffectKey = useRef(null);
  const pendingPlayerDamage = useRef(false);

  const isDamageCard = CARDS.some(
    (card) => card.id === lastEffect?.cardId && card.dmg > 0
  );


  useEffect(() => {
  if (s.opp.hp > 0) {
    setHideOpponent(false);
  }
}, [s.opp.hp]);  

  const opponentEffect = (() => {
    if (
      lastEffect?.who === "me" &&
      lastEffect?.target === "opp" &&
      isDamageCard
    ) {
      const effect = effectsByCardId[lastEffect.cardId];

      return effect
        ? {
            ...effect,
            key: lastEffect.key,
            cardId: lastEffect.cardId,
          }
        : null;
    }

    if (
      lastEffect?.who === "opp" &&
      lastEffect?.target === "opp"
    ) {
      const effectKey =
        lastEffect.cardId === "ward"
          ? "shield"
          : lastEffect.cardId;

      if (!["heal", "shield"].includes(effectKey)) {
        return null;
      }

      const effect = skillEffects[effectKey];

      return effect
        ? {
            ...effect,
            key: lastEffect.key,
            cardId: lastEffect.cardId,
          }
        : null;
    }

    return null;
  })();

  const over = s.me.hp <= 0 || s.opp.hp <= 0;
  const won = s.opp.hp <= 0;

  const opponentHeight = Math.min(
    Math.max(height * 0.34, 210),
    280
  );

  const statsPadding = Math.max(
    12,
    Math.min(width * 0.07, 40)
  );


  const isOpponentDamageAttack =
    lastEffect?.who === "opp" &&
    lastEffect?.target === "me" &&
    isDamageCard;

  const opponentAnimation = isOpponentDamageAttack
    ? "attack"
    : "idle";

  const opponentAnimationKey = isOpponentDamageAttack
    ? lastEffect.key
    : 0;

  const isEnemyMeteor =
    isOpponentDamageAttack &&
    lastEffect?.cardId === "meteor";

  const isHealing =
    lastEffect?.who === "me" &&
    lastEffect?.cardId === "heal";

  const moveNoticeFontSize = Math.max(
    13,
    Math.min(width * 0.05, height * 0.035, 22)
  );

  useEffect(() => {
    moveNoticeOpacity.stopAnimation();
    moveNoticeScale.stopAnimation();
    moveNoticeTranslateY.stopAnimation();
    moveNoticeOpacity.setValue(0);
    moveNoticeScale.setValue(0.75);
    moveNoticeTranslateY.setValue(0);

    const animation = Animated.sequence([
      Animated.parallel([
        Animated.spring(moveNoticeScale, {
          toValue: 1.08,
          friction: 6,
          tension: 180,
          useNativeDriver: true,
        }),
        Animated.timing(moveNoticeOpacity, {
          toValue: 1,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(moveNoticeTranslateY, {
            toValue: -7,
            duration: 30,
            useNativeDriver: true,
          }),
          Animated.timing(moveNoticeTranslateY, {
            toValue: 7,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(moveNoticeTranslateY, {
            toValue: -4,
            duration: 35,
            useNativeDriver: true,
          }),
          Animated.timing(moveNoticeTranslateY, {
            toValue: 4,
            duration: 35,
            useNativeDriver: true,
          }),
          Animated.timing(moveNoticeTranslateY, {
            toValue: 0,
            duration: 30,
            useNativeDriver: true,
          }),
        ]),
      ]),
      Animated.timing(moveNoticeScale, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.delay(1000),
      Animated.timing(moveNoticeOpacity, {
        toValue: 0,
        duration: 900,
        useNativeDriver: true,
      }),
    ]);

    animation.start();
    return () => animation.stop();
  }, [
    s.log,
    lastEffect?.key,
    moveNoticeOpacity,
    moveNoticeScale,
    moveNoticeTranslateY,
  ]);


  useEffect(() => {
    if (lastEffect?.key == null) {
      previousEffectKey.current = null;
      return;
    }

    if (previousEffectKey.current === lastEffect.key) {
      return;
    }

    previousEffectKey.current = lastEffect.key;

    const sounds = CARD_AUDIO[lastEffect.cardId];
    if (sounds?.cast) {
      playSfx(sounds.cast);
    }
    if (sounds?.impact && lastEffect.attackDamage > 0) {
      playSfx(sounds.impact);
    }
    if (lastEffect.target === "me" && lastEffect.shieldOutcome) {
      playSfx(
        lastEffect.shieldOutcome === "absorb"
          ? "shield_absorb"
          : "shield_break"
      );
    }

    setSpellFlashKey(null);
    pendingPlayerDamage.current = false;

    if (isHealing) {
      setFlashType("heal");
      setSpellFlashKey(lastEffect.key);
    }

    if (isOpponentDamageAttack) {
      pendingPlayerDamage.current = true;
    }
  }, [
    lastEffect?.key,
    lastEffect?.who,
    lastEffect?.cardId,
    lastEffect?.attackDamage,
    lastEffect?.shieldOutcome,
    lastEffect?.target,
    isHealing,
    isOpponentDamageAttack,
  ]);


const handleOpponentAttackComplete = () => {
  if (pendingPlayerDamage.current) {
    pendingPlayerDamage.current = false;

    setFlashType(isEnemyMeteor ? "critical" : "damage");
    setSpellFlashKey(null);

    setBookShakeHits((value) => value + 1);
    setDamageFlashHits((value) => value + 1);
  }

  if (s.opp.hp <= 0) {
    setHideOpponent(true);
  }
};




  return (
    <View style={{ flex: 1, minHeight: 0 }}>
      <Pressable
        style={st.exitBtn}
        onPress={onExit}
        accessibilityRole="button"
        accessibilityLabel={matchOver ? "Exit PvP" : "Exit duel and surrender"}
        hitSlop={8}
      >
        <Ionicons name="close" size={25} color="#FFFFFF" />
      </Pressable>

      {/* Opponent area */}
      <ImageBackground
        source={require("../../../assets/images/duelBG.png")}
        style={{
          height: opponentHeight,
          width: "100%",
          flexGrow: 0,
          flexShrink: 0,
          justifyContent: "center",
          alignItems: "center",
        }}
        resizeMode="cover"
      >
        <View
          style={{
            width: "100%",
            paddingHorizontal: statsPadding,
          }}
        >
          <Stats
            p={s.opp}
            label={opponentUsername}
            align="center"
            hits={s.hits.opp}
            manaUses={s.manaUses.opp}
          />
        </View>

        {!hideOpponent && (
        <Wizard
          avatarId={opponentAvatarId}
          hairId={opponentHairId}
          robeId={opponentRobeId}
          auraId={opponentAuraId}
          spellbookId={opponentSpellbookId}
          hits={s.hits.opp}
          flip
          effect={opponentEffect}
          animation={opponentAnimation}
          animationKey={opponentAnimationKey}
           onAnimationComplete={handleOpponentAttackComplete}
          />
        )}
      </ImageBackground>

      {/* Middle area */}
      <View
        style={[
          st.mid,
          {
            flex: 1,
            minHeight: 0,
            justifyContent: "center",
          },
        ]}
      >
        <Animated.Text
          style={[
            st.log,
            {
              fontSize: moveNoticeFontSize,
              opacity: moveNoticeOpacity,
              transform: [
                { translateY: moveNoticeTranslateY },
                { scale: moveNoticeScale },
              ],
            },
          ]}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
        >
          {s.log}
        </Animated.Text>

      </View>

      <View style={st.mineAndBook}>
        {/* Your HP and stats */}
        <View style={st.mine}>
          <Stats
            p={s.me}
            label="You"
            align="flex-start"
            hits={s.hits.me}
            manaUses={s.manaUses.me}
          />
        </View>

        {/* Spellbook handles its own shake */}
        <Book
          s={s}
          shakeHits={bookShakeHits}
          onPlay={(id) => {
            dispatch({ t: "play", who: "me", id });
            send({ type: "play", id });
          }}
        />
      </View>

      <Pressable
        disabled={s.turn !== "me" || over}
        style={[
          st.endBtn,
          (s.turn !== "me" || over) && {
            opacity: 0.35,
          },
        ]}
        onPress={() => {
          dispatch({ t: "end", who: "me" });
          send({ type: "end" });
        }}
      >
        <Text style={[st.btnTxt, st.endBtnText]}>
          {s.turn === "me" ? "END TURN" : "RIVAL'S TURN…"}
        </Text>
      </Pressable>

      {/* End game overlay */}
      {over && (
        <View style={st.overlay}>
          <Text style={st.logo}>
            {won ? "Victory!" : "Defeated"}
          </Text>
          <Text style={st.waitingRoomStatus}>
            {resultAcknowledged
              ? "Waiting for your rival to confirm the result..."
              : status || "Tap OK to return to the waiting room."}
          </Text>
          {!resultAcknowledged && (
            <Pressable
              style={st.btn}
              onPress={onConfirmResult}
              accessibilityRole="button"
              accessibilityLabel="OK, return to waiting room"
            >
              <Text style={st.btnTxt}>OK</Text>
            </Pressable>
          )}
        </View>
      )}

      {/* Screen damage/heal flash */}
      <DamageFlash
        hits={damageFlashHits}
        spellKey={spellFlashKey}
        type={flashType}
      />
    </View>
  );
}
