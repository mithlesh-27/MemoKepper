import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Modal
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import NoteCard from "../components/NoteCard";
import { loadNotes, deleteNote, togglePin } from "../storage/storage";

export default function HomeScreen({ navigation }) {

  /* ---------------- STATE ---------------- */

  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("list");
  const [menuVisible, setMenuVisible] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [sortBy, setSortBy] = useState("updated");

  /* ---------------- STABLE LOAD ---------------- */

  const refreshNotes = useCallback(() => {
    loadNotes().then((data) => {
      setNotes(Array.isArray(data) ? data : []);
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshNotes();
    }, [refreshNotes])
  );

  /* ---------------- ACTIONS ---------------- */

  const handleDelete = async (id) => {
    await deleteNote(id);
    refreshNotes();
  };

  const handlePin = async (id) => {
    await togglePin(id);
    refreshNotes();
  };

  /* ---------------- FILTER ---------------- */

  const filteredNotes = useMemo(() => {

    const lowerSearch = search.toLowerCase();

    const filtered = notes.filter((n) => {

      const title = n?.title || "";
      const blocks = n?.blocks || [];

      const textMatch = blocks.some(
        (b) =>
          b?.type === "text" &&
          (b?.content || "").toLowerCase().includes(lowerSearch)
      );

      const matchesSearch =
        title.toLowerCase().includes(lowerSearch) || textMatch;

      const isTask =
        blocks.some((b) => b?.type === "check" || b?.type === "checklist");

      if (activeTab === "notes" && isTask) return false;
      if (activeTab === "tasks" && !isTask) return false;

      return matchesSearch;
    });

    filtered.sort((a, b) => {

      if (a?.pinned !== b?.pinned) {
        return b.pinned ? 1 : -1;
      }

      const aCreated = a?.createdAt || 0;
      const bCreated = b?.createdAt || 0;

      const aUpdated = a?.updatedAt || aCreated;
      const bUpdated = b?.updatedAt || bCreated;

      return sortBy === "created"
        ? bCreated - aCreated
        : bUpdated - aUpdated;
    });

    return filtered;

  }, [notes, search, activeTab, sortBy]);

  /* ---------------- RENDER ---------------- */

  const renderNote = ({ item }) => (
    <NoteCard
      note={item}
      navigation={navigation}
      onDelete={handleDelete}
      onPin={handlePin}
      style={
        viewMode === "grid"
          ? styles.gridCard
          : viewMode === "card"
          ? styles.cardView
          : null
      }
    />
  );

  /* ---------------- UI ---------------- */

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.topBar}>
        <View style={styles.tabs}>
          {["all", "notes", "tasks"].map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tab,
                activeTab === tab && styles.activeTab
              ]}
            >
              <Text style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText
              ]}>
                {tab.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          onPress={() => setMenuVisible(true)}
          style={styles.menuButton}
        >
          <Text style={styles.menuIcon}>⋮</Text>
        </TouchableOpacity>
      </View>

      {/* SEARCH */}
      <TextInput
        placeholder="Search notes..."
        placeholderTextColor="#888"
        value={search}
        onChangeText={setSearch}
        style={styles.searchInput}
      />

      {/* MENU */}
      <Modal visible={menuVisible} transparent animationType="fade">
        <View style={styles.overlay}>

          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            onPress={() => setMenuVisible(false)}
          />

          <View style={styles.menu}>
            <Text style={styles.menuTitle}>View</Text>

            {["list", "card", "grid"].map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => {
                  setViewMode(type);
                  setMenuVisible(false);
                }}
              >
                <Text style={styles.menuText}>{type.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}

            <Text style={styles.menuTitle}>Sort By</Text>

            <TouchableOpacity onPress={() => setSortBy("updated")}>
              <Text style={styles.menuText}>Last Updated</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setSortBy("created")}>
              <Text style={styles.menuText}>Created Date</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

      {/* LIST */}
      <FlatList
        key={viewMode} // 🔥 CRITICAL FIX
        data={filteredNotes}
        keyExtractor={(item) => item.id?.toString()}
        renderItem={renderNote}
        numColumns={viewMode === "grid" ? 2 : 1}
        columnWrapperStyle={
          viewMode === "grid" ? styles.gridWrapper : null
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("Editor")}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#121212",
    paddingHorizontal: 12,
    paddingTop: 10
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10
  },

  tabs: {
    flexDirection: "row"
  },

  tab: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginRight: 8
  },

  activeTab: {
    backgroundColor: "#1e90ff"
  },

  tabText: {
    color: "#aaa",
    fontSize: 14
  },

  activeTabText: {
    color: "#fff",
    fontWeight: "bold"
  },

  /* ✅ FIXED MENU BUTTON */
  menuButton: {
    padding: 5
  },

  menuIcon: {
    fontSize: 22,
    color: "#fff"
  },

  searchInput: {
    backgroundColor: "#1e1e1e",
    color: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "flex-start",
    alignItems: "flex-end"
  },

  menu: {
    marginTop: 60,
    marginRight: 10,
    backgroundColor: "#222",
    borderRadius: 5,
    padding: 12,
    width: 125
  },

  menuTitle: {
    color: "#98e3b9",
    fontSize: 10,
    marginTop: 1
  },

  menuText: {
    color: "#d9cbd3",
    paddingVertical: 5
  },

  /* ✅ PERFECT GRID */
  gridWrapper: {
    justifyContent: "space-between"
  },

  gridCard: {
    flex: 1,
    margin: 5,
    maxWidth: "48%"
  },

  cardView: {
    marginBottom: 10
  },

  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    backgroundColor: "#1e90ff",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center"
  },

  fabText: {
    color: "#fff",
    fontSize: 28
  },

  /* ✅ EMPTY STATE */
  emptyBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },

  emptyText: {
    color: "#888",
    fontSize: 14
  }

});