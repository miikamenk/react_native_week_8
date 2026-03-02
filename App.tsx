import "react-native-gesture-handler";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { enableScreens } from "react-native-screens";

import HomeScreen from "./screens/HomeScreen";
import ViewEntryScreen from "./screens/ViewEntryScreen";
import EditEntryScreen from "./screens/EditEntryScreen";
import { RootStackParamList } from "./navigation/types";

enableScreens();

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: "My Journal" }}
        />
        <Stack.Screen
          name="ViewEntry"
          component={ViewEntryScreen}
          options={{ title: "Entry" }}
        />
        <Stack.Screen
          name="EditEntry"
          component={EditEntryScreen}
          options={{ presentation: "modal" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
