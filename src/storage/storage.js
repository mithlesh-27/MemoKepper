import AsyncStorage from "@react-native-async-storage/async-storage";

const NOTES_KEY = "MEMO_NOTES";

/* ---------------- LOAD ---------------- */
export async function loadNotes() {
  try {
    const json = await AsyncStorage.getItem(NOTES_KEY);
    if (!json) return [];

    const data = JSON.parse(json);

    if (!Array.isArray(data)) return [];

    // ✅ MIGRATE OLD NOTES
    const now = Date.now();

    const fixed = data.map((note) => ({
      id: note.id,
      title: note.title || "",
      pinned: note.pinned || false,

      // ✅ ensure blocks exist
      blocks: Array.isArray(note.blocks)
        ? note.blocks
        : note.content
        ? [{ type: "text", content: note.content }]
        : [],

      // ✅ timestamps fix
      createdAt: note.createdAt || now,
      updatedAt: note.updatedAt || now
    }));

    return fixed;
  } catch (error) {
    console.log("Error loading notes:", error);
    return [];
  }
}

/* ---------------- SAVE ---------------- */
export async function saveNote(note) {
  try {
    const notes = await loadNotes();
    const now = Date.now();

    const newNote = {
      ...note,
      blocks: note.blocks || [],
      createdAt: note.createdAt || now,
      updatedAt: now
    };

    const index = notes.findIndex((n) => n.id === note.id);

    if (index >= 0) {
      notes[index] = newNote;
    } else {
      notes.push(newNote);
    }

    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch (error) {
    console.log("Error saving note:", error);
  }
}

/* ---------------- DELETE ---------------- */
export async function deleteNote(id) {
  try {
    const notes = await loadNotes();
    const filtered = notes.filter((n) => n.id !== id);

    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.log("Error deleting note:", error);
  }
}

/* ---------------- PIN ---------------- */
export async function togglePin(id) {
  try {
    const notes = await loadNotes();

    const updated = notes.map((n) =>
      n.id === id
        ? { ...n, pinned: !n.pinned, updatedAt: Date.now() }
        : n
    );

    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(updated));
  } catch (error) {
    console.log("Error toggling pin:", error);
  }
}