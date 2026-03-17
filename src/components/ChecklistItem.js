import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function ChecklistItem({ item, toggle }) {
  return (
    <TouchableOpacity onPress={toggle} style={styles.container}>
      <Text style={[styles.text, item.done && styles.done]}>
        {item.done ? "☑" : "☐"} {item.text}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 6
  },
  text: {
    fontSize: 16
  },
  done: {
    textDecorationLine: "line-through",
    color: "gray"
  }
});