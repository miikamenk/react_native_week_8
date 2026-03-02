import { useEffect, useState } from "react";
import {
  Alert,
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import Markdown from "react-native-markdown-display";

import { RootStackParamList } from "../navigation/types";
import { deleteEntry, subscribeToEntry } from "../services/entries";
import { Entry } from "../types";

type Props = NativeStackScreenProps<RootStackParamList, "ViewEntry">;

const ViewEntryScreen = ({ route, navigation }: Props) => {
  const { entryId } = route.params;
  const [entry, setEntry] = useState<Entry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToEntry(entryId, (value) => {
      setEntry(value);
      setLoading(false);
    });
    return unsubscribe;
  }, [entryId]);

  useEffect(() => {
    navigation.setOptions({ title: entry?.title || "Entry" });
  }, [entry, navigation]);

  const handleDelete = () => {
    if (!entry) return;
    Alert.alert("Delete entry", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteEntry(entry.id);
          navigation.reset({ index: 0, routes: [{ name: "Home" }] });
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!entry) {
    return (
      <View style={styles.centered}>
        <Text>Entry not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.timestamp}>
        Created {entry.createdAt.toLocaleString()}
      </Text>
      <Text style={styles.timestamp}>
        Updated {entry.updatedAt.toLocaleString()}
      </Text>
      <Markdown style={markdownStyles}>{entry.body || ""}</Markdown>
      <View style={styles.actions}>
        <ActionButton
          label="Edit"
          onPress={() =>
            navigation.navigate("EditEntry", { entryId: entry.id })
          }
        />
        <ActionButton label="Delete" tone="danger" onPress={handleDelete} />
      </View>
    </ScrollView>
  );
};

type ButtonProps = {
  label: string;
  tone?: "default" | "danger";
  onPress: () => void;
};

const ActionButton = ({ label, tone = "default", onPress }: ButtonProps) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      styles.action,
      tone === "danger" && styles.actionDanger,
      pressed && styles.actionPressed,
    ]}
  >
    <Text style={styles.actionText}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fff",
    minHeight: "100%",
    gap: 16,
  },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  timestamp: { fontSize: 12, color: "#666" },
  actions: { flexDirection: "row", gap: 12, marginTop: 8 },
  action: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#111",
    alignItems: "center",
  },
  actionDanger: { backgroundColor: "#c62828" },
  actionPressed: { opacity: 0.8 },
  actionText: { color: "#fff", fontWeight: "600" },
});

const markdownStyles = StyleSheet.create({
  body: { fontSize: 16, color: "#222", lineHeight: 22 },
});

export default ViewEntryScreen;
