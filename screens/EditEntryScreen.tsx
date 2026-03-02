import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import Markdown from "react-native-markdown-display";

import { RootStackParamList } from "../navigation/types";
import {
  createEntry,
  subscribeToEntry,
  updateEntry,
} from "../services/entries";

type Props = NativeStackScreenProps<RootStackParamList, "EditEntry">;

const EditEntryScreen = ({ navigation, route }: Props) => {
  const entryId = route.params?.entryId;
  const isEditing = Boolean(entryId);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: isEditing ? "Edit Entry" : "New Entry" });
  }, [isEditing, navigation]);

  useEffect(() => {
    if (!entryId) return;
    const unsubscribe = subscribeToEntry(entryId, (entry) => {
      if (!entry) return;
      setTitle(entry.title);
      setBody(entry.body);
    });
    return unsubscribe;
  }, [entryId]);

  const handleSave = async () => {
    if (saving) {
      return;
    }
    if (!title.trim()) {
      Alert.alert("Title required", "Give your entry a name.");
      return;
    }
    const draft = { title: title.trim(), body };
    setSaving(true);
    try {
      if (isEditing && entryId) {
        await updateEntry(entryId, draft);
        navigation.replace("ViewEntry", { entryId });
      } else {
        const newId = await createEntry(draft);
        navigation.replace("ViewEntry", { entryId: newId });
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Save failed", "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Title</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="My entry title"
        style={styles.titleInput}
      />

      <View style={styles.previewRow}>
        <Text style={styles.label}>Preview markdown</Text>
        <Switch value={preview} onValueChange={setPreview} />
      </View>

      {preview ? (
        <View style={styles.previewBox}>
          <Markdown style={markdownStyles}>
            {body || "*Start writing to see preview*"}
          </Markdown>
        </View>
      ) : (
        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="Write your thoughts in markdown..."
          multiline
          textAlignVertical="top"
          style={styles.bodyInput}
        />
      )}
      <Pressable
        disabled={saving}
        onPress={handleSave}
        style={({ pressed }) => [
          styles.saveButton,
          saving && styles.saveButtonDisabled,
          pressed && !saving && styles.saveButtonPressed,
        ]}
      >
        <Text style={styles.saveButtonLabel}>
          {saving ? "Saving..." : "Save"}
        </Text>
      </Pressable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12 },
  label: { fontSize: 14, color: "#333", fontWeight: "500" },
  titleInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  bodyInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    minHeight: 240,
  },
  previewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  previewBox: {
    borderWidth: 1,
    borderColor: "#e3e3e3",
    borderRadius: 10,
    padding: 14,
    minHeight: 240,
    backgroundColor: "#fafafa",
  },
  saveButton: {
    backgroundColor: "#111",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonPressed: { opacity: 0.85 },
  saveButtonLabel: { color: "#fff", fontSize: 16, fontWeight: "600" },
});

const markdownStyles = StyleSheet.create({
  body: { fontSize: 15, color: "#222", lineHeight: 22 },
});

export default EditEntryScreen;
