
import { useEffect, useRef, useState } from "react";
import { Animated, View, StyleSheet } from "react-native";

import { HitShake } from "../Animation/HitShake";
import SpriteSheet from "../../shared/SpriteSheet";

import {
  DEFAULT_WIZARD_AVATAR,
  getWizardAnimation,
} from "../../../constants/wizardAvatars";
import {
  DEFAULT_AURA_ID,
  DEFAULT_HAIR_ID,
  DEFAULT_ROBE_ID,
  DEFAULT_SPELLBOOK_ID,
  getAura,
  getHair,
  getRobe,
  getSpellbook,
} from "../../../data/characterParts";

export function Wizard({
  avatarId = DEFAULT_WIZARD_AVATAR,
  robeId = DEFAULT_ROBE_ID,
  hairId = DEFAULT_HAIR_ID,
  auraId = DEFAULT_AURA_ID,
  spellbookId = DEFAULT_SPELLBOOK_ID,
  hits,
  flip,
  effect,
  animation = "idle",
  animationKey = 0,
  onAnimationComplete,
  onEffectComplete,
}) {
  const [currentAnimation, setCurrentAnimation] = useState("idle");
  const [activeEffect, setActiveEffect] = useState(null);
  const [shakeTrigger, setShakeTrigger] = useState(0);

  const previousHits = useRef(hits);
  const pendingShake = useRef(false);
  const effectActive = useRef(false);
  const nonDamageEffect = useRef(false);

  const onAnimationCompleteRef = useRef(onAnimationComplete);
  const onEffectCompleteRef = useRef(onEffectComplete);

  const isCasting = currentAnimation === "attack";
  const selectedAnimation = getWizardAnimation(
    avatarId,
    isCasting ? "idle" : currentAnimation
  );
  const selectedAura = getAura(auraId);
  const selectedRobe = getRobe(robeId);
  const selectedHair = getHair(hairId);
  const selectedSpellbook = getSpellbook(spellbookId);
  const castingCircle = selectedSpellbook.castingCircle;
  const castingFps = castingCircle.fps * 2;
  const castingDuration = (castingCircle.frameCount / castingFps) * 1000;
  const castingCircleScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    castingCircleScale.setValue(1);

    if (!isCasting) return undefined;

    const scaleAnimation = Animated.timing(castingCircleScale, {
      toValue: 1.6,
      duration: castingDuration,
      useNativeDriver: true,
    });

    scaleAnimation.start();
    return () => scaleAnimation.stop();
  }, [animationKey, castingCircleScale, castingDuration, isCasting]);

  useEffect(() => {
    onAnimationCompleteRef.current = onAnimationComplete;
  }, [onAnimationComplete]);

  useEffect(() => {
    onEffectCompleteRef.current = onEffectComplete;
  }, [onEffectComplete]);

  useEffect(() => {
    if (!animationKey || animation !== "attack") return;
    setCurrentAnimation("attack");
  }, [animationKey, animation]);

  useEffect(() => {
    if (!effect || effect.key == null) return;

    effectActive.current = true;

    nonDamageEffect.current = [
      "heal",
      "shield",
      "ward",
    ].includes(effect.cardId);

    pendingShake.current = false;

    setActiveEffect(effect);
  }, [effect?.key]);

  useEffect(() => {
    if (hits > previousHits.current) {
      previousHits.current = hits;

      if (nonDamageEffect.current) return;

      if (effectActive.current) {
        pendingShake.current = true;
      } else if (currentAnimation !== "attack") {
        setShakeTrigger((value) => value + 1);
      }
    } else {
      previousHits.current = hits;
    }
  }, [hits, currentAnimation]);

  const handleAnimationComplete = () => {
    setCurrentAnimation("idle");
    onAnimationCompleteRef.current?.();
  };

  const handleShakeComplete = () => {};

  const handleEffectComplete = () => {
    effectActive.current = false;
    nonDamageEffect.current = false;
    setActiveEffect(null);

    if (pendingShake.current) {
      pendingShake.current = false;
      setShakeTrigger((value) => value + 1);
    }

    onEffectCompleteRef.current?.();
  };

  return (
    <View style={styles.wizard}>
      {selectedAura.source && (
        <View pointerEvents="none" style={styles.auraLayer}>
          <View style={styles.wideAura}>
            <SpriteSheet
              source={selectedAura.source}
              frameWidth={selectedAura.frameWidth}
              frameHeight={selectedAura.frameHeight}
              frameCount={selectedAura.frameCount}
              fps={selectedAura.fps}
              scale={0.8}
              paused={isCasting}
            />
          </View>
        </View>
      )}
      <HitShake
        hits={shakeTrigger}
        style={styles.shakeArea}
        onComplete={handleShakeComplete}
      >
        <View style={styles.container}>
          <View
            style={[
              styles.sprite,
              {
                transform: [
                  { scaleX: flip ? -1 : 1 },
                ],
              },
            ]}
          >
            <SpriteSheet
              key={`${avatarId}-${currentAnimation}-${animationKey}`}
              source={selectedAnimation.source}
              layers={[
                ...(selectedAnimation.layers || []),
                selectedRobe.source,
                selectedHair.source,
                selectedSpellbook.source,
              ]}
              frameCount={selectedAnimation.frameCount}
              fps={
                selectedAnimation.fps ||
                (currentAnimation === "attack" ? 20 : 8)
              }
              scale={1}
              paused={isCasting}
              loop={currentAnimation === "idle"}
            />
          </View>
        </View>
      </HitShake>

      {isCasting && (
        <View pointerEvents="none" style={styles.castingOverlay}>
          <Animated.View
            style={{ transform: [{ scale: castingCircleScale }] }}
          >
            <SpriteSheet
              key={`cast-${animationKey}`}
              source={castingCircle.source}
              frameCount={castingCircle.frameCount}
              frameWidth={castingCircle.frameWidth}
              frameHeight={castingCircle.frameHeight}
              fps={castingFps}
              loop={false}
              scale={1}
              onComplete={handleAnimationComplete}
            />
          </Animated.View>
        </View>
      )}

      {activeEffect && (
        <View
          pointerEvents="none"
          style={styles.effectOverlay}
        >
          <SpriteSheet
            key={activeEffect.key}
            source={activeEffect.source}
            frameCount={activeEffect.frameCount}
            frameWidth={activeEffect.frameWidth}
            frameHeight={activeEffect.frameHeight}
            fps={activeEffect.fps}
            loop={false}
            scale={activeEffect.scale || 1.5}
            onComplete={handleEffectComplete}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wizard: {
    width: 128,
    height: 128,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    overflow: "visible",
    position: "relative",
  },

  auraLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },

  wideAura: {
    transform: [{ scaleX: 0.9 }, { scaleY: 0.4 }],
  },

  shakeArea: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  container: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },

  sprite: {
    alignItems: "center",
    justifyContent: "center",
  },

  effectOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
    overflow: "visible",
  },

  castingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 5,
    overflow: "visible",
  },
});
