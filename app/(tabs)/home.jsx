import {
  StyleSheet,
  ImageBackground,
  View,
  Text,
  ActivityIndicator,
  Alert,
} from "react-native";

import React, { useEffect, useState } from "react";
import { useRouter } from "expo-router";

import { Fonts } from "../../constants/Fonts";

import { useHomeLayout } from "../../hooks/useHomeLayout";
import { useHomeData } from "../../hooks/useHomeData";

import HomeHeader from "../../components/home/HomeHeader";
import ExpProgressCard from "../../components/home/ExpProgressCard";
import StatsRow from "../../components/home/StatsRow";
import WizardAvatar from "../../components/home/WizardAvatar";
import CharacterPartSlots from "../../components/home/CharacterPartSlots";
import DailyTaskCard from "../../components/home/DailyTaskCard";
import WizardMessage from "../../components/shared/wizardModal";
import HomeStatAllocationModal from "../../components/home/HomeStatAllocationModal";
import RobeSelectorModal from "../../components/home/RobeSelectorModal";
import PartSelectorModal from "../../components/home/PartSelectorModal";
import {
  AURAS,
  CHARACTER_PART_PRICES,
  getOwnedCharacterPartId,
  getOwnedCharacterParts,
  getAura,
  getHair,
  getRobe,
  getSpellbook,
  HAIR_CATEGORIES,
  HAIR_PARTS,
  ICE_SPELLBOOK_ID,
  NO_SPELLBOOK_ID,
  SPELLBOOKS,
} from "../../data/characterParts";
import {
  equipAura,
  equipHair,
  equipRobe,
  equipSpellbook,
  purchaseCharacterPart,
} from "../../services/characterCustomizationService";

import {
  getTodayKey,
  markDailyRewardModalSeen,
} from "../../services/lessonCompletionService";

const Home = () => {
  const router = useRouter();
  const layout = useHomeLayout();

  const {
    student,

    dailyTask,

    level,
    xp,
    maxXp,
    statPoints,
    streak,
    expPercent,
    stats,

    syncing,
    error,
    refreshStudent,
    setStudent,
    isHomeReady,
  } = useHomeData();

  const [showStatModal, setShowStatModal] = useState(false);
  const [showDailyRewardModal, setShowDailyRewardModal] = useState(false);
  const [robeSelectorVisible, setRobeSelectorVisible] = useState(false);
  const [savingRobeId, setSavingRobeId] = useState(null);
  const [auraSelectorVisible, setAuraSelectorVisible] = useState(false);
  const [hairSelectorVisible, setHairSelectorVisible] = useState(false);
  const [spellbookSelectorVisible, setSpellbookSelectorVisible] = useState(false);
  const [savingAuraId, setSavingAuraId] = useState(null);
  const [savingHairId, setSavingHairId] = useState(null);
  const [savingSpellbookId, setSavingSpellbookId] = useState(null);
  const [purchasingPartId, setPurchasingPartId] = useState(null);
  const [newlyEquippedParts, setNewlyEquippedParts] = useState({});
  const ownedCharacterParts = getOwnedCharacterParts(student);
  const selectedRobeId = getOwnedCharacterPartId(
    student,
    "robe",
    student?.equippedParts?.robeId
  );
  const selectedAuraId = getOwnedCharacterPartId(
    student,
    "aura",
    student?.equippedParts?.auraId
  );
  const selectedHairId = getOwnedCharacterPartId(
    student,
    "hair",
    student?.equippedParts?.hairId
  );
  const selectedSpellbookId = getOwnedCharacterPartId(
    student,
    "spellbook",
    student?.equippedParts?.spellbookId
  );

  const markNewlyEquipped = (partKey, previousId, nextId) => {
    if (previousId === nextId) return;
    setNewlyEquippedParts((current) => ({ ...current, [partKey]: nextId }));
  };

  const clearNewlyEquipped = (partKey) => {
    setNewlyEquippedParts((current) => {
      const next = { ...current };
      delete next[partKey];
      return next;
    });
  };

  const handleGearPurchase = async (slot, partId) => {
    if (purchasingPartId) return;

    setPurchasingPartId(partId);

    try {
      const result = await purchaseCharacterPart(slot, partId);
      setStudent(result.student);
    } catch (purchaseError) {
      Alert.alert(
        "Unable to buy gear",
        purchaseError?.message || "Please try again."
      );
    } finally {
      setPurchasingPartId(null);
    }
  };

  useEffect(() => {
    if (!isHomeReady || !student) return;

    const todayKey = getTodayKey();

    const receivedDailyRewardToday =
      student.lastLessonRewardDate === todayKey;

    const alreadySawDailyRewardModal =
      student.lastDailyRewardModalDate === todayKey;

    if (receivedDailyRewardToday && !alreadySawDailyRewardModal) {
      setShowDailyRewardModal(true);
    }
  }, [isHomeReady, student]);

  useEffect(() => {
    if (!isHomeReady) return;

    if (statPoints > 0) {
      setShowStatModal(true);
    }
  }, [isHomeReady, statPoints]);

  const handleDailyTaskPress = () => {
    router.push("/lessons");
  };

  const handleCloseDailyRewardModal = async () => {
    try {
      setShowDailyRewardModal(false);

      await markDailyRewardModalSeen();
      await refreshStudent();
    } catch (err) {
      console.log("Close daily reward modal error:", err);
    }
  };

  const handleCloseStatModal = async () => {
    setShowStatModal(false);
    await refreshStudent();
  };

  const handleStudentUpdated = async () => {
    await refreshStudent();
  };

  const handleRobeSelect = async (robeId) => {
    if (savingRobeId) return;

    setSavingRobeId(robeId);

    try {
      const result = await equipRobe(robeId);
      setStudent(result.student);
      markNewlyEquipped("robe", selectedRobeId, robeId);
      setRobeSelectorVisible(false);
    } catch (error) {
      Alert.alert(
        "Unable to equip robe",
        error?.message || "Please try again."
      );
    } finally {
      setSavingRobeId(null);
    }
  };

  const handleAuraSelect = async (auraId) => {
    if (savingAuraId) return;
    setSavingAuraId(auraId);
    try {
      const result = await equipAura(auraId);
      setStudent(result.student);
      markNewlyEquipped("aura", selectedAuraId, auraId);
      setAuraSelectorVisible(false);
    } catch (error) {
      Alert.alert("Unable to equip aura", error?.message || "Please try again.");
    } finally {
      setSavingAuraId(null);
    }
  };

  const handleHairSelect = async (hairId) => {
    if (savingHairId) return;
    setSavingHairId(hairId);
    try {
      const result = await equipHair(hairId);
      setStudent(result.student);
      markNewlyEquipped("hair", selectedHairId, hairId);
      setHairSelectorVisible(false);
    } catch (error) {
      Alert.alert("Unable to equip hair", error?.message || "Please try again.");
    } finally {
      setSavingHairId(null);
    }
  };

  const handleSpellbookSelect = async (spellbookId) => {
    if (savingSpellbookId) return;
    setSavingSpellbookId(spellbookId);
    try {
      const result = await equipSpellbook(spellbookId);
      setStudent(result.student);
      markNewlyEquipped("spellbook", selectedSpellbookId, spellbookId);
      setSpellbookSelectorVisible(false);
    } catch (error) {
      Alert.alert(
        "Unable to equip spellbook",
        error?.message || "Please try again."
      );
    } finally {
      setSavingSpellbookId(null);
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/images/homeScreenBg.png")}
      style={styles.background}
      resizeMode="cover"
    >
      {!isHomeReady ? (
        <View style={styles.loadingContainer}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#FFD86B" />

            <Text style={styles.loadingTitle}>Loading Wizard Data</Text>

            <Text style={styles.loadingText}>
              {error
                ? "Something went wrong while loading your data."
                : "Preparing your progress..."}
            </Text>
          </View>
        </View>
      ) : (
        <>
          <View
            style={[
              styles.container,
              {
                padding: layout.screenPadding,
                paddingBottom: layout.screenBottomPadding,
              },
            ]}
          >
            <HomeHeader student={student} layout={layout} />

            <ExpProgressCard
              xp={xp}
              maxXp={maxXp}
              expPercent={expPercent}
            />

            {statPoints > 0 && (
              <View style={styles.statPointNotice}>
                <Text style={styles.statPointText}>
                  You have {statPoints} unused stat points.
                </Text>
              </View>
            )}

            <StatsRow stats={stats} layout={layout} />

              <CharacterPartSlots
                layout={layout}
                hairLabel={getHair(selectedHairId).shortLabel}
                robeLabel={getRobe(selectedRobeId).shortLabel}
                spellbookLabel={getSpellbook(selectedSpellbookId).shortLabel}
                auraLabel={getAura(selectedAuraId).shortLabel}
                hairPart={getHair(selectedHairId)}
                robePart={getRobe(selectedRobeId)}
                spellbookPart={getSpellbook(selectedSpellbookId)}
                spellbookIconSource={getSpellbook(selectedSpellbookId).iconSource}
                auraPart={getAura(selectedAuraId)}
                newlyEquippedParts={newlyEquippedParts}
                onHairPress={() => {
                  clearNewlyEquipped("hair");
                  setHairSelectorVisible(true);
                }}
                onRobePress={() => {
                  clearNewlyEquipped("robe");
                  setRobeSelectorVisible(true);
                }}
                onSpellbookPress={() => {
                  clearNewlyEquipped("spellbook");
                  setSpellbookSelectorVisible(true);
                }}
                onAuraPress={() => {
                  clearNewlyEquipped("aura");
                  setAuraSelectorVisible(true);
                }}
              >
                <WizardAvatar
                  scale={layout.wizardScale * 0.75}
                  hairId={selectedHairId}
                  robeId={selectedRobeId}
                  auraId={selectedAuraId}
                  spellbookId={selectedSpellbookId}
                />
              </CharacterPartSlots>

            <DailyTaskCard
              task={dailyTask}
              layout={layout}
              onPress={handleDailyTaskPress}
            />

            {syncing && (
              <Text style={styles.syncText}>Syncing latest progress...</Text>
            )}
          </View>

          <RobeSelectorModal
            visible={robeSelectorVisible}
            selectedRobeId={selectedRobeId}
            savingRobeId={savingRobeId}
            purchasingId={purchasingPartId}
            ownedIds={ownedCharacterParts.robe}
            gold={student?.gold}
            price={CHARACTER_PART_PRICES.robe}
            onSelect={handleRobeSelect}
            onPurchase={(partId) => handleGearPurchase("robe", partId)}
            onClose={() => {
              if (!savingRobeId && !purchasingPartId) {
                setRobeSelectorVisible(false);
              }
            }}
          />

          <PartSelectorModal
            visible={auraSelectorVisible}
            title="CHOOSE YOUR AURA"
            subtitle="Select an aura for your wizard"
            parts={AURAS}
            selectedId={selectedAuraId}
            savingId={savingAuraId}
            purchasingId={purchasingPartId}
            ownedIds={ownedCharacterParts.aura}
            gold={student?.gold}
            price={CHARACTER_PART_PRICES.aura}
            onSelect={handleAuraSelect}
            onPurchase={(partId) => handleGearPurchase("aura", partId)}
            onClose={() => {
              if (!savingAuraId && !purchasingPartId) {
                setAuraSelectorVisible(false);
              }
            }}
          />

          <PartSelectorModal
            visible={hairSelectorVisible}
            title="CHOOSE YOUR HAIR"
            subtitle="Select a style for your wizard"
            parts={HAIR_PARTS}
            categoryTabs={HAIR_CATEGORIES}
            selectedId={selectedHairId}
            savingId={savingHairId}
            purchasingId={purchasingPartId}
            ownedIds={ownedCharacterParts.hair}
            gold={student?.gold}
            price={CHARACTER_PART_PRICES.hair}
            onSelect={handleHairSelect}
            onPurchase={(partId) => handleGearPurchase("hair", partId)}
            onClose={() => {
              if (!savingHairId && !purchasingPartId) {
                setHairSelectorVisible(false);
              }
            }}
          />

          <PartSelectorModal
            visible={spellbookSelectorVisible}
            title="CHOOSE YOUR SPELLBOOK"
            subtitle="Select a spellbook for your wizard"
            parts={SPELLBOOKS.filter(
              (spellbook) =>
                spellbook.id !== NO_SPELLBOOK_ID &&
                spellbook.id !== ICE_SPELLBOOK_ID
            )}
            selectedId={selectedSpellbookId}
            savingId={savingSpellbookId}
            purchasingId={purchasingPartId}
            ownedIds={ownedCharacterParts.spellbook}
            gold={student?.gold}
            price={CHARACTER_PART_PRICES.spellbook}
            onSelect={handleSpellbookSelect}
            onPurchase={(partId) =>
              handleGearPurchase("spellbook", partId)
            }
            onClose={() => {
              if (!savingSpellbookId && !purchasingPartId) {
                setSpellbookSelectorVisible(false);
              }
            }}
          />

          <WizardMessage
            visible={showDailyRewardModal}
            title="Daily Lesson Reward!"
            message={`Great job! You finished your first lesson today.\n\n+30 XP  +20 Gold\n🔥 Streak: ${streak} day${
              streak === 1 ? "" : "s"
            }`}
            type="complete"
            buttonText="CLAIM"
            onClose={handleCloseDailyRewardModal}
          />

          <HomeStatAllocationModal
            visible={!showDailyRewardModal && showStatModal}
            level={level}
            statPoints={statPoints}
            onClose={handleCloseStatModal}
            onStudentUpdated={handleStudentUpdated}
          />
        </>
      )}
    </ImageBackground>
  );
};

export default Home;

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },

  container: {
    flex: 1,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: "rgba(19, 11, 43, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  loadingCard: {
    width: "100%",
    maxWidth: 280,
    backgroundColor: "rgba(25, 20, 58, 0.96)",
    borderWidth: 3,
    borderColor: "#FFD86B",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
  },

  loadingTitle: {
    fontFamily: Fonts.heading,
    fontSize: 22,
    color: "#FFD86B",
    marginTop: 16,
    marginBottom: 6,
    textAlign: "center",
  },

  loadingText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: "#EDE7FF",
    textAlign: "center",
    lineHeight: 19,
  },

  statPointNotice: {
    backgroundColor: "rgba(255, 216, 107, 0.16)",
    borderWidth: 1.5,
    borderColor: "#FFD86B",
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
  },

  statPointText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: "#FFD86B",
    textAlign: "center",
  },

  syncText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: "#FFD86B",
    textAlign: "center",
    marginTop: 6,
  },
});