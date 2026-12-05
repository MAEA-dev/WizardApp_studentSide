import { useEffect, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Fonts } from "../../constants/Fonts";
import { getCharacterPartRarity } from "../../data/characterParts";
import { TouchableOpacity } from "../shared/AudioTouchable";

const RARITY_COLORS = {
  common: "#A7A9B4",
  rare: "#54B7FF",
  epic: "#C184FF",
  legendary: "#E8B84A",
};

const PARCHMENT_BANDS = [
  "#F3E3B8",
  "#F0DFAF",
  "#EDDAA6",
  "#EAD69D",
  "#E6D093",
  "#E2CA89",
  "#DDC27F",
  "#D9B976",
];

const PART_COLUMNS = [
  [
    { id: "hair", label: "HAIR", icon: "person-outline" },
    { id: "robe", label: "ROBE", icon: "shirt-outline" },
  ],
  [
    { id: "spellbook", label: "GRIMOIRE", icon: "book-outline" },
    { id: "aura", label: "AURA", icon: "sparkles-outline" },
  ],
];

export default function CharacterPartSlots({
  layout,
  children,
  hairLabel,
  robeLabel,
  spellbookLabel,
  auraLabel,
  hairPart,
  robePart,
  spellbookPart,
  spellbookIconSource,
  auraPart,
  newlyEquippedParts = {},
  onHairPress,
  onRobePress,
  onSpellbookPress,
  onAuraPress,
}) {
  const compact = layout.isVerySmall;
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const equippedParts = {
    hair: hairPart,
    robe: robePart,
    spellbook: spellbookPart,
    aura: auraPart,
  };
  const sideWidth = compact ? 84 : 90;
  const slotWidth = compact ? 72 : 76;
  const frameSize = compact ? 56 : 60;
  const centerX = containerSize.width / 2;
  const columnGap = 14;
  const slotGroupHeight = frameSize + 29;
  const stackTop = Math.max(
    0,
    (containerSize.height - (slotGroupHeight * 2 + columnGap)) / 2
  );
  const firstFrameCenter = stackTop + 12 + frameSize / 2;
  const secondFrameCenter =
    stackTop + slotGroupHeight + columnGap + 12 + frameSize / 2;
  const leftFrameX = sideWidth - slotWidth / 2 + frameSize / 2;
  const rightFrameX = containerSize.width - leftFrameX;
  const connectorLines = containerSize.width
    ? [
        {
          id: "hair",
          active: !!hairPart?.source,
          style: getConnectorStyle(
            leftFrameX,
            firstFrameCenter + (compact ? -8 : -12),
            centerX - 40,
            containerSize.height * 0.3
          ),
        },
        {
          id: "robe",
          active: !!robePart?.source,
          style: getConnectorStyle(
            leftFrameX,
            secondFrameCenter + (compact ? 7 : 10),
            centerX - 40,
            containerSize.height * 0.6
          ),
        },
        {
          id: "spellbook",
          active: !!spellbookIconSource,
          style: getConnectorStyle(
            rightFrameX,
            firstFrameCenter + (compact ? -3 : -4),
            centerX + 34,
            containerSize.height * 0.46
          ),
        },
        {
          id: "aura",
          active: !!auraPart?.source,
          style: getConnectorStyle(
            rightFrameX,
            secondFrameCenter + (compact ? 9 : 13),
            centerX + 42,
            containerSize.height * 0.7
          ),
        },
      ]
    : [];

  return (
    <View
      style={[styles.container, compact && styles.containerCompact]}
      onLayout={({ nativeEvent }) => {
        const { width, height } = nativeEvent.layout;
        setContainerSize((current) =>
          current.width === width && current.height === height
            ? current
            : { width, height }
        );
      }}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {connectorLines
          .filter((line) => line.active)
          .map((line) => (
            <View
              key={line.id}
              style={[styles.connector, line.style]}
            />
          ))}
      </View>
      <View
        style={[styles.sideColumn, styles.leftColumn, { width: sideWidth }]}
      >
        {PART_COLUMNS[0].map((slot) => (
          <PartSlot
            key={slot.id}
            slot={slot}
            compact={compact}
            slotWidth={slotWidth}
            frameSize={frameSize}
            part={equippedParts[slot.id]}
            status={
              slot.id === "hair"
                ? hairLabel
                : slot.id === "robe"
                  ? robeLabel
                  : null
            }
            newlyEquippedPartId={newlyEquippedParts[slot.id]}
            onPress={
              slot.id === "hair"
                ? onHairPress
                : slot.id === "robe"
                  ? onRobePress
                  : undefined
            }
          />
        ))}
      </View>

      <View pointerEvents="none" style={styles.character}>
        {children}
      </View>

      <View
        style={[styles.sideColumn, styles.rightColumn, { width: sideWidth }]}
      >
        {PART_COLUMNS[1].map((slot) => (
          <PartSlot
            key={slot.id}
            slot={slot}
            compact={compact}
            slotWidth={slotWidth}
            frameSize={frameSize}
            part={equippedParts[slot.id]}
            previewSource={
              slot.id === "spellbook" ? spellbookIconSource : undefined
            }
            status={
              slot.id === "spellbook"
                ? spellbookLabel
                : slot.id === "aura"
                  ? auraLabel
                  : null
            }
            newlyEquippedPartId={newlyEquippedParts[slot.id]}
            onPress={
              slot.id === "spellbook"
                ? onSpellbookPress
                : slot.id === "aura"
                  ? onAuraPress
                  : undefined
            }
          />
        ))}
      </View>
    </View>
  );
}

function PartSlot({
  slot,
  compact,
  slotWidth,
  frameSize,
  part,
  previewSource,
  status,
  newlyEquippedPartId,
  onPress,
}) {
  const iconSize = 40;
  const frameWidth = part?.frameWidth || 128;
  const frameHeight = part?.frameHeight || 128;
  const frameCount = part?.frameCount || 3;
  const previewScale = iconSize / frameWidth;
  const hasItem = !!(previewSource || part?.source);
  const isNew = hasItem && part?.id === newlyEquippedPartId;
  const rarityColor = RARITY_COLORS[getCharacterPartRarity(part)];
  const itemName = hasItem
    ? toTitleCase(status || part?.shortLabel || part?.name)
    : "EMPTY";
  const verticalOffset = {
    hair: compact ? -8 : -12,
    robe: compact ? 7 : 10,
    spellbook: compact ? -3 : -4,
    aura: compact ? 9 : 13,
  }[slot.id];
  const pressScale = useRef(new Animated.Value(1)).current;
  const glowOpacity = useRef(new Animated.Value(0.25)).current;
  const imageStyle = previewSource
    ? { width: iconSize, height: iconSize }
    : {
        width: frameWidth * frameCount * previewScale,
        height: frameHeight * previewScale,
      };

  useEffect(() => {
    if (!hasItem) {
      glowOpacity.setValue(0);
      return undefined;
    }

    glowOpacity.setValue(0.25);
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(glowOpacity, {
          toValue: 0.9,
          duration: 900,
          useNativeDriver: false,
        }),
        Animated.timing(glowOpacity, {
          toValue: 0.25,
          duration: 900,
          useNativeDriver: false,
        }),
      ])
    );
    pulse.start();

    return () => pulse.stop();
  }, [glowOpacity, hasItem]);

  const animatePress = (toValue) => {
    Animated.spring(pressScale, {
      toValue,
      speed: 28,
      bounciness: 0,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View
      style={[
        styles.slotPosition,
      {
        width: slotWidth,
        transform: [{ translateY: verticalOffset }],
      },
      ]}
    >
      <Animated.View
      style={[styles.pressScale, { transform: [{ scale: pressScale }] }]}
      >
      <TouchableOpacity
        style={styles.slotButton}
        accessibilityRole="button"
        accessibilityLabel={`${slot.label}, ${itemName}${isNew ? ", newly equipped" : ""}`}
        activeOpacity={1}
        onPressIn={() => animatePress(0.94)}
        onPressOut={() => animatePress(1)}
        disabled={!onPress}
        onPress={onPress}
      >
        <View style={styles.frameWrap}>
          <View style={styles.slotTag}>
            <Text style={styles.slotTagText}>{slot.label}</Text>
          </View>
          <Animated.View
            style={[
              styles.frame,
              {
                width: frameSize,
                height: frameSize,
                borderColor: hasItem ? "#E8B84A" : "#A7A9B4",
                borderStyle: hasItem ? "solid" : "dashed",
                shadowColor: rarityColor,
                shadowOpacity: hasItem ? glowOpacity : 0,
                elevation: hasItem ? 5 : 0,
              },
            ]}
          >
            <View
              style={[
                styles.iconPlate,
                { width: frameSize - 10, height: frameSize - 10 },
              ]}
            >
              {PARCHMENT_BANDS.map((color, index) => (
                <View
                  key={color}
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    top: `${(index * 100) / PARCHMENT_BANDS.length}%`,
                    left: 0,
                    right: 0,
                    height: `${100 / PARCHMENT_BANDS.length}%`,
                    backgroundColor: color,
                  }}
                />
              ))}
              <View
                style={[
                  styles.iconViewport,
                  slot.id === "robe" && styles.robeIconViewport,
                ]}
              >
                {hasItem ? (
                  <Image
                    source={previewSource || part.source}
                    resizeMode={previewSource ? "contain" : "stretch"}
                    style={imageStyle}
                  />
                ) : (
                  <Ionicons name="add" size={22} color="#FFE49A" />
                )}
              </View>
              </View>
            <View pointerEvents="none" style={styles.topHighlight} />
            <View pointerEvents="none" style={[styles.cornerNotch, styles.topLeftNotch]} />
            <View pointerEvents="none" style={[styles.cornerNotch, styles.topRightNotch]} />
            <View pointerEvents="none" style={[styles.cornerNotch, styles.bottomLeftNotch]} />
            <View pointerEvents="none" style={[styles.cornerNotch, styles.bottomRightNotch]} />
            {isNew && <View style={styles.newItemDot} />}
          </Animated.View>
        </View>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[styles.itemName, compact && styles.itemNameCompact]}
        >
          {itemName}
        </Text>
      </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

function getConnectorStyle(startX, startY, endX, endY) {
  const dx = endX - startX;
  const dy = endY - startY;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);

  return {
    left: (startX + endX - length) / 2,
    top: (startY + endY) / 2,
    width: length,
    transform: [{ rotate: `${angle}rad` }],
  };
}

function toTitleCase(value = "") {
  return value.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 220,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 5,
    overflow: "visible",
  },

  containerCompact: {
    minHeight: 202,
    marginHorizontal: 9,
  },

  sideColumn: {
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    zIndex: 2,
  },

  leftColumn: {
    alignItems: "flex-end",
  },

  rightColumn: {
    alignItems: "flex-start",
  },

  character: {
    flex: 1,
    minWidth: 0,
    alignSelf: "stretch",
    justifyContent: "center",
    zIndex: 1,
  },

  connector: {
    position: "absolute",
    height: 0,
    borderTopWidth: 1,
    borderStyle: "dotted",
    borderColor: "#E8B84A",
    opacity: 0.75,
  },

  slotPosition: {
    alignItems: "center",
  },

  pressScale: {
    width: "100%",
    alignItems: "center",
  },

  slotButton: {
    width: "100%",
    alignItems: "center",
    overflow: "visible",
  },

  frameWrap: {
    position: "relative",
    marginTop: 12,
  },

  slotTag: {
    position: "absolute",
    top: -10,
    left: 0,
    right: 0,
    zIndex: 2,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 1,
    paddingVertical: 1,
    backgroundColor: "#1A1240",
    borderWidth: 1,
    borderColor: "#E8B84A",
  },

  slotTagText: {
    fontFamily: Fonts.pixel,
    fontSize: 6,
    lineHeight: 8,
    color: "#FFE49A",
    textAlign: "center",
  },

  frame: {
    alignItems: "center",
    justifyContent: "center",
    padding: 3,
    borderWidth: 2,
    backgroundColor: "#76552F",
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 7,
  },

  iconPlate: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#76552F",
    overflow: "hidden",
  },

  iconViewport: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  robeIconViewport: {
    height: 50,
    paddingBottom: 30,
  },

  topHighlight: {
    position: "absolute",
    top: 1,
    left: 6,
    right: 6,
    height: 1,
    backgroundColor: "#FFF0B1",
  },

  cornerNotch: {
    position: "absolute",
    width: 5,
    height: 5,
    backgroundColor: "#1A1240",
  },

  topLeftNotch: {
    top: -1,
    left: -1,
  },

  topRightNotch: {
    top: -1,
    right: -1,
  },

  bottomLeftNotch: {
    bottom: -1,
    left: -1,
  },

  bottomRightNotch: {
    bottom: -1,
    right: -1,
  },

  newItemDot: {
    position: "absolute",
    top: -5,
    right: -5,
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    backgroundColor: "#F04452",
    zIndex: 3,
  },

  itemName: {
    width: "100%",
    marginTop: 5,
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    color: "#FFFFFF",
    textAlign: "center",
    textShadowColor: "#0A071A",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },

  itemNameCompact: {
    fontSize: 9,
  },
});
