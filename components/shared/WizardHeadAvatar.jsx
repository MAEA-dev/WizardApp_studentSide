import { StyleSheet, View } from "react-native";

import {
  DEFAULT_WIZARD_AVATAR,
  getWizardAnimation,
} from "../../constants/wizardAvatars";
import { getHair, getHairId } from "../../data/characterParts";
import SpriteSheet from "./SpriteSheet";

const HEAD_TOP = 8;
const HEAD_HEIGHT = 74;

export default function WizardHeadAvatar({ hairId, size, headScale = 0.8 }) {
  const idleAnimation = getWizardAnimation(
    DEFAULT_WIZARD_AVATAR,
    "idle"
  );
  const hair = getHair(getHairId(hairId));
  const headSize = size * headScale;
  const scale = headSize / HEAD_HEIGHT;

  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
        },
      ]}
      pointerEvents="none"
    >
      <View
        style={[
          styles.crop,
          {
            width: headSize,
            height: headSize,
            borderRadius: headSize / 2,
          },
        ]}
      >
        <View style={{ transform: [{ translateY: -HEAD_TOP * scale }] }}>
          <SpriteSheet
            source={idleAnimation.source}
            layers={hair.source ? [hair.source] : []}
            frameCount={idleAnimation.frameCount}
            fps={idleAnimation.fps}
            scale={scale}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: "center",
    justifyContent: "center",
  },
  crop: {
    overflow: "hidden",
    alignItems: "center",
  },
});
