import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { RootStackParamList } from "../navigation/types";
import { subscribeToEntries } from "../services/entries";
import { Entry } from "../types";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

const HomeScreen = ({ navigation }: Props) => {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToEntries((list) => {
      setEntries(list);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.center}>
          <ActivityIndicator />
        </View>
      </SafeAreaView>
    );
  }

  const Empty = () => (
    <View style={styles.center}>
      <Text style={styles.empty}>Nothing yet</Text>
      <Text style={styles.meta}>Add a quick note to get started.</Text>
      <Pressable
        style={styles.cta}
        onPress={() => navigation.navigate("EditEntry")}
      >
        <Text style={styles.ctaText}>New entry</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen}>
      {entries.length === 0 ? (
        <Empty />
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                navigation.navigate("ViewEntry", { entryId: item.id })
              }
              style={({ pressed }) => [
                styles.card,
                pressed && styles.cardPressed,
              ]}
            >
              <Text style={styles.cardTitle}>{item.title || "Untitled"}</Text>
              <Text style={styles.cardMeta}>
                Updated {item.updatedAt.toLocaleString()}
              </Text>
              <Text style={styles.cardBody} numberOfLines={2}>
                {item.body || "..."}
              </Text>
            </Pressable>
          )}
          ItemSeparatorComponent={() => <View style={styles.gap} />}
        />
      )}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.cardPressed]}
        onPress={() => navigation.navigate("EditEntry")}
      >
        <Text style={styles.fabLabel}>+</Text>
      </Pressable>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  list: { padding: 16, paddingBottom: 96, gap: 12 },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ededed",
    backgroundColor: "#fff",
  },
  cardPressed: { opacity: 0.7 },
  cardTitle: { fontSize: 18, fontWeight: "600", color: "#111" },
  cardMeta: { fontSize: 12, color: "#777", marginTop: 4 },
  cardBody: { fontSize: 14, color: "#333", marginTop: 8 },
  gap: { height: 12 },
  empty: { fontSize: 20, fontWeight: "600", color: "#111" },
  meta: { fontSize: 14, color: "#555", textAlign: "center" },
  cta: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#111",
  },
  ctaText: { color: "#fff", fontWeight: "600" },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
  },
  fabLabel: { color: "#fff", fontSize: 28, marginTop: -2 },
});

export default HomeScreen;
