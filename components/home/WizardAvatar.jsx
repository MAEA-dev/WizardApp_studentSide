
import { StyleSheet, View } from "react-native";
import SpriteSheet from "../shared/SpriteSheet";

import {
  DEFAULT_WIZARD_AVATAR,
  getWizardAnimation,
} from "../../constants/wizardAvatars";
import {
  getHair,
  getRobe,
  getAura,
  getSpellbook,
} from "../../data/characterParts";

export default function WizardAvatar({
  scale,
  hairId,
  robeId,
  auraId,
  spellbookId,
}) {
  const idleAnimation = getWizardAnimation(
    DEFAULT_WIZARD_AVATAR,
    "idle"
  );
  const robe = getRobe(robeId);
  const hair = getHair(hairId);
  const aura = getAura(auraId);
  const spellbook = getSpellbook(spellbookId);

  return (
    <View style={styles.wizardSection}>
      {aura.source && (
        <View pointerEvents="none" style={styles.auraLayer}>
          <View style={styles.wideAura}>
            <SpriteSheet
              source={aura.source}
              frameWidth={aura.frameWidth}
              frameHeight={aura.frameHeight}
              frameCount={aura.frameCount}
              fps={aura.fps}
              scale={scale * 1.05}
            />
          </View>
        </View>
      )}
      <SpriteSheet
        source={idleAnimation.source}
        layers={[robe.source, hair.source, spellbook.source]}
        frameCount={idleAnimation.frameCount}
        fps={idleAnimation.fps}
        scale={scale}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wizardSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    margin: 20,
    overflow: "visible",
  },
  auraLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  wideAura: {
    transform: [{ scaleX: 1.15 }, { scaleY: 0.85 }],
  },
});
