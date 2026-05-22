import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          tabBarStyle: {
            backgroundColor: "#0a0e1a",
            borderTopColor: "#1e2d42",
          },
          tabBarActiveTintColor: "#0a84ff",
          tabBarInactiveTintColor: "#64748b",
          headerStyle: { backgroundColor: "#0a0e1a" },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "700" },
        }}
      >
        <Tabs.Screen
          name="(tabs)/index"
          options={{
            title: "Bracket",
            tabBarIcon: ({ color, size }) => <Ionicons name="trophy-outline" size={size} color={color} />,
            headerTitle: "2026 Cup Predictor",
          }}
        />
        <Tabs.Screen
          name="(tabs)/teams"
          options={{
            title: "Teams",
            tabBarIcon: ({ color, size }) => <Ionicons name="shield-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="(tabs)/players"
          options={{
            title: "Players",
            tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="(tabs)/historical"
          options={{
            title: "History",
            tabBarIcon: ({ color, size }) => <Ionicons name="time-outline" size={size} color={color} />,
          }}
        />
      </Tabs>
    </>
  );
}
