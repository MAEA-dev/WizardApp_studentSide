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
import { ROBES } from "../../data/characterParts";
import { TouchableOpacity } from "../shared/AudioTouchable";
import SpriteSheet from "../shared/SpriteSheet";

const BASE_BODY_SPRITE = require("../../assets/images/baseBody.png");
const ROBE_CATEGORIES = [
  { id: "owned", label: "OWNED" },
  { id: "Male", label: "MALE" },
  { id: "Female", label: "FEMALE" },
];

export default function RobeSelectorModal({
  visible,
  selectedRobeId,
  savingRobeId,
  purchasingId,
  ownedIds = [],
  gold = 0,
  price = 0,
  onSelect,
  onPurchase,
  onClose,
}) {
  const [activeCategory, setActiveCategory] = useState("owned");

  useEffect(() => {
    if (!visible) return;

    const selectedRobe = ROBES.find((robe) => robe.id === selectedRobeId);
    setActiveCategory(
      selectedRobe?.category === "Starter"
        ? "owned"
        : selectedRobe?.category || "owned"
    );
  }, [visible, selectedRobeId]);

  const visibleRobes =
    activeCategory === "owned"
      ? ROBES.filter((robe) => ownedIds.includes(robe.id))
      : ROBES.filter((robe) => robe.category === activeCategory);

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
              <Text style={styles.title}>CHOOSE YOUR ROBE</Text>
              <Text style={styles.subtitle}>Select a style for your wizard</Text>
            </View>
            <TouchableOpacity
              accessibilityLabel="Close robe selection"
              onPress={onClose}
              disabled={!!savingRobeId || !!purchasingId}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="#D8CFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.tabs}>
            {ROBE_CATEGORIES.map((category) => {
              const isActive = category.id === activeCategory;

              return (
                <TouchableOpacity
                  key={category.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isActive }}
                  style={[styles.tab, isActive && styles.tabActive]}
                  onPress={() => setActiveCategory(category.id)}
                  disabled={!!savingRobeId || !!purchasingId}
                >
                  <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                    {category.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.options}
          >
            {visibleRobes.map((robe) => {
              const isOwned = ownedIds.includes(robe.id);
              const isSelected = isOwned && robe.id === selectedRobeId;
              const isSaving = robe.id === savingRobeId;
              const isPurchasing = robe.id === purchasingId;
              const hasEnoughGold = Number(gold) >= price;

              return (
                <TouchableOpacity
                  key={robe.id}
                  activeOpacity={0.85}
                  style={[
                    styles.option,
                    isSelected && styles.optionSelected,
                    !isOwned && styles.optionLocked,
                  ]}
                  onPress={() =>
                    isOwned ? onSelect(robe.id) : onPurchase(robe.id)
                  }
                  disabled={
                    !!savingRobeId ||
                    !!purchasingId ||
                    isSelected ||
                    (!isOwned && !hasEnoughGold)
                  }
                >
                  <View style={styles.preview}>
                    <SpriteSheet
                      source={BASE_BODY_SPRITE}
                      layers={[robe.source]}
                      frameCount={3}
                      fps={5}
                      scale={0.42}
                    />
                  </View>

                  <View style={styles.optionInfo}>
                    <Text style={styles.robeName}>{robe.name}</Text>
                    <Text style={styles.robeCategory}>
                      {robe.category} style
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

  title: {
    fontFamily: Fonts.heading,
    fontSize: 18,
    color: "#FFD86B",
  },

  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: "#D8CFFF",
    marginTop: 4,
  },

  closeButton: {
    padding: 4,
  },

  options: {
    gap: 10,
  },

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

  optionInfo: {
    flex: 1,
    paddingHorizontal: 10,
  },

  robeName: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: "#FFFFFF",
  },

  robeCategory: {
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

  statusBadgeSelected: {
    backgroundColor: "#BFA7FF",
  },
  statusBadgeLocked: {
    backgroundColor: "#D2C5EE",
  },

  statusText: {
    fontFamily: Fonts.title,
    fontSize: 11,
    color: "#24194B",
  },

  statusTextSelected: {
    color: "#21103F",
  },
});
