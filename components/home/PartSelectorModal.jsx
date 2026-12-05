import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Fonts } from "../../constants/Fonts";
import { TouchableOpacity } from "../shared/AudioTouchable";
import SpriteSheet from "../shared/SpriteSheet";

const BASE_BODY_SPRITE = require("../../assets/images/baseBody.png");
const OWNED_CATEGORY = "Owned";
const ALL_CATEGORY = "All";

export default function PartSelectorModal({
  visible,
  title,
  subtitle,
  parts,
  categoryTabs,
  selectedId,
  savingId,
  purchasingId,
  ownedIds = [],
  gold = 0,
  price = 0,
  onSelect,
  onPurchase,
  onClose,
}) {
  const hasCategoryTabs = !!categoryTabs?.length;
  const filterTabs = hasCategoryTabs
    ? [OWNED_CATEGORY, ...categoryTabs]
    : [ALL_CATEGORY, OWNED_CATEGORY];
  const [activeCategory, setActiveCategory] = useState(
    categoryTabs?.[0] || ALL_CATEGORY
  );
  const visibleParts =
    activeCategory === OWNED_CATEGORY
      ? parts.filter((part) => ownedIds.includes(part.id))
      : activeCategory === ALL_CATEGORY
        ? parts
        : parts.filter(
            (part) =>
              part.category === activeCategory || part.category === "Starter"
          );

  useEffect(() => {
    if (!visible) return;

    const selectedPart = parts.find((part) => part.id === selectedId);
    setActiveCategory(
      categoryTabs?.includes(selectedPart?.category)
        ? selectedPart.category
        : categoryTabs?.[0] || ALL_CATEGORY
    );
  }, [visible, categoryTabs, parts, selectedId]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.modalCard}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
            <TouchableOpacity
              accessibilityLabel={`Close ${title.toLowerCase()}`}
              onPress={onClose}
              disabled={!!savingId || !!purchasingId}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="#D8CFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.tabs}>
            {filterTabs.map((category) => {
              const isActive = category === activeCategory;

              return (
                <TouchableOpacity
                  key={category}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isActive }}
                  style={[styles.tab, isActive && styles.tabActive]}
                  onPress={() => setActiveCategory(category)}
                  disabled={!!savingId || !!purchasingId}
                >
                  <Text
                    style={[
                      styles.tabText,
                      isActive && styles.tabTextActive,
                    ]}
                  >
                    {category.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.options}
          >
            {visibleParts.map((part) => {
              const isOwned = ownedIds.includes(part.id);
              const isSelected = isOwned && part.id === selectedId;
              const isSaving = part.id === savingId;
              const isPurchasing = part.id === purchasingId;
              const hasEnoughGold = Number(gold) >= price;

              return (
                <TouchableOpacity
                  key={part.id}
                  activeOpacity={0.85}
                  style={[
                    styles.option,
                    isSelected && styles.optionSelected,
                    !isOwned && styles.optionLocked,
                  ]}
                  onPress={() =>
                    isOwned ? onSelect(part.id) : onPurchase(part.id)
                  }
                  disabled={
                    !!savingId ||
                    !!purchasingId ||
                    isSelected ||
                    (!isOwned && !hasEnoughGold)
                  }
                >
                  <View style={styles.preview}>
                    {part.previewBehind ? (
                      <View style={styles.previewStack}>
                        <View style={styles.wideAura}>
                          <SpriteSheet
                            source={part.source}
                            frameWidth={part.frameWidth || 128}
                            frameHeight={part.frameHeight || 128}
                            frameCount={part.frameCount || 8}
                            fps={part.fps || 8}
                            scale={0.38}
                          />
                        </View>
                        <View
                          pointerEvents="none"
                          style={styles.previewCharacter}
                        >
                          <SpriteSheet
                            source={BASE_BODY_SPRITE}
                            frameCount={3}
                            fps={5}
                            scale={0.42}
                          />
                        </View>
                      </View>
                    ) : (
                      <SpriteSheet
                        source={BASE_BODY_SPRITE}
                        layers={part.source ? [part.source] : []}
                        frameCount={3}
                        fps={5}
                        scale={0.42}
                      />
                    )}
                  </View>

                  <View style={styles.optionInfo}>
                    <Text style={styles.partName}>{part.name}</Text>
                    <Text style={styles.partCategory}>
                      {part.category} style
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      isSelected && styles.statusBadgeSelected,
                      !isOwned && !hasEnoughGold && styles.statusBadgeLocked,
                    ]}
                  >
                    {isSaving || isPurchasing ? (
                      <ActivityIndicator size="small" color="#24194B" />
                    ) : (
                      <Text
                        style={[
                          styles.statusText,
                          isSelected && styles.statusTextSelected,
                        ]}
                      >
                        {isSelected
                          ? "EQUIPPED"
                          : isOwned
                            ? "EQUIP"
                            : hasEnoughGold
                              ? `BUY ${price}G`
                              : `NEED ${price}G`}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    backgroundColor: "rgba(8, 4, 20, 0.78)",
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "78%",
    backgroundColor: "#302653",
    borderWidth: 3,
    borderColor: "#A98BEF",
    borderRadius: 24,
    padding: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: { fontFamily: Fonts.heading, fontSize: 18, color: "#FFD86B" },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: "#D8CFFF",
    marginTop: 4,
  },
  closeButton: { padding: 4 },
  options: { gap: 10 },
  tabs: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    backgroundColor: "#58477D",
    borderWidth: 1,
    borderColor: "#B49AEF",
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: "#FFD86B",
    borderColor: "#FFD86B",
  },
  tabText: {
    fontFamily: Fonts.title,
    fontSize: 10,
    color: "#FFFFFF",
  },
  tabTextActive: {
    color: "#24194B",
  },
  option: {
    minHeight: 86,
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    backgroundColor: "#4D3B74",
    borderWidth: 2,
    borderColor: "#A98BEF",
    borderRadius: 16,
  },
  optionSelected: {
    borderColor: "#FFE18A",
    backgroundColor: "#665083",
  },
  optionLocked: {
    backgroundColor: "#40345F",
  },
  preview: {
    width: 68,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#392D5B",
    borderRadius: 12,
    overflow: "hidden",
  },
  previewStack: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  wideAura: {
    transform: [{ scaleX: 1.1 }],
  },
  previewCharacter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  optionInfo: { flex: 1, paddingHorizontal: 10 },
  partName: { fontFamily: Fonts.bodyBold, fontSize: 14, color: "#FFFFFF" },
  partCategory: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: "#E2D5FF",
    marginTop: 3,
  },
  statusBadge: {
    minWidth: 82,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: "#FFD86B",
    borderRadius: 9,
  },
  statusBadgeSelected: { backgroundColor: "#BFA7FF" },
  statusBadgeLocked: { backgroundColor: "#D2C5EE" },
  statusText: {
    fontFamily: Fonts.title,
    fontSize: 11,
    color: "#24194B",
  },
  statusTextSelected: { color: "#21103F" },
});
