import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function NoteCard({
  note,
  onDelete,
  onPin,
  navigation,
  style
}) {

  // ✅ Extract preview content safely
  const getPreview = () => {
    if (!note?.blocks) return "";

    const textBlock = note.blocks.find(b => b.type === "text");
    const checklist = note.blocks.find(b => b.type === "checklist");

    if (textBlock) return textBlock.content;

    if (checklist) {
      const pending = checklist.items.filter(i => !i.checked).length;
      return `${pending} tasks pending`;
    }

    return "";
  };

  return (
    <TouchableOpacity
      style={[styles.card, style, note.pinned && styles.pinned]}
      onPress={() => navigation.navigate("Editor", { note })}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <Text numberOfLines={1} style={styles.title}>
          {note.title || "Untitled"}
        </Text>

        <TouchableOpacity onPress={() => onPin(note.id)}>
          <Text style={{ color: note.pinned ? "#FFD700" : "#888", fontSize: 18 }}>
            📌
          </Text>
        </TouchableOpacity>
      </View>

      {/* CONTENT */}
      <Text numberOfLines={3} style={styles.content}>
        {getPreview()}
      </Text>

      {/* DATE */}
      <Text style={styles.date}>
        {note.updatedAt
          ? new Date(note.updatedAt).toLocaleDateString()
          : ""}
      </Text>

      {/* ACTION */}
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => onDelete(note.id)} style={styles.deleteButton}>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1e1e1e",
    padding: 12,
    marginVertical: 6,
    borderRadius: 10,
  },

  pinned: {
    borderColor: "#FFD700",
    borderWidth: 1
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5
  },

  title: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#fff",
    flex: 1
  },

  content: {
    color: "#ccc",
    fontSize: 13,
    marginBottom: 6
  },

  date: {
    fontSize: 11,
    color: "#888",
    marginBottom: 6
  },

  actions: {
    flexDirection: "row",
    justifyContent: "flex-end"
  },

  deleteButton: {
    backgroundColor: "#ff4d4d",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6
  },

  deleteText: {
    color: "#fff",
    fontSize: 12
  }
});