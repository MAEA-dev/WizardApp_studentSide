import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import MenuModalSection from "./home/menuModal/MenuModalSection";
import MenuModalTabs from "./home/menuModal/MenuModalTabs";
import { useBattleStats } from "../hooks/useBattleStats";

const HISTORY_SECTIONS = [
  {
    id: "battle-history",
    tabTitle: "Battles",
    title: "Battle History",
    icon: "shield",
    type: "history",
    emptyMessage:
      "No battle records yet. Complete a dungeon battle to see it here.",
    items: [],
  },
  {
    id: "win-rate",
    tabTitle: "Win Rate",
    title: "Win Rate",
    icon: "trophy",
    type: "history",
    emptyMessage: "No battles yet. Complete a battle to see your statistics.",
    items: [],
  },
];

export default function ProfileHistoryTab() {
  const [activeSectionId, setActiveSectionId] = useState(
    HISTORY_SECTIONS[0].id
  );
  const {
    overall,
    pve,
    pvp,
    history,
    loading,
    error,
    refresh,
  } = useBattleStats();

  const sections = useMemo(
    () =>
      HISTORY_SECTIONS.map((section) => {
        if (section.id === "battle-history") {
          return {
            ...section,
            items: history.map((entry, index) => {
              const date =
                entry.timestamp?.toDate?.() ||
                (entry.timestamp ? new Date(entry.timestamp) : null);
              const formattedDate =
                date && !Number.isNaN(date.getTime())
                  ? date.toLocaleString()
                  : "Date unavailable";
              const battleLabel =
                entry.battleType === "pvp" ? "PvP" : "Dungeon";

              return {
                id: entry.id || `${entry.result}-${index}`,
                title: `${
                  entry.result === "won" ? "Victory" : "Defeat"
                } — ${entry.enemy || "Monster"}`,
                description: `${battleLabel} • ${formattedDate}`,
                status: entry.result === "won" ? "WON" : "LOST",
              };
            }),
          };
        }

        const categories = [
          ["Overall", overall],
          ["PvE", pve],
          ["PvP", pvp],
        ];

        return {
          ...section,
          items: categories
            .filter(([, stats]) => stats.totalBattles > 0)
            .map(([label, stats]) => ({
              id: label.toLowerCase(),
              title: label,
              description: `${stats.wins} wins · ${stats.losses} losses`,
              status: `${stats.winRate}%`,
            })),
        };
      }),
    [history, overall, pve, pvp]
  );

  const activeSection =
    sections.find((section) => section.id === activeSectionId) || sections[0];

  return (
    <View style={styles.container}>
      <MenuModalTabs
        sections={sections}
        activeSectionId={activeSectionId}
        onTabPress={setActiveSectionId}
      />
      <MenuModalSection
        section={activeSection}
        sectionType="history"
        loading={loading}
        error={error}
        onRefresh={refresh}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
});
