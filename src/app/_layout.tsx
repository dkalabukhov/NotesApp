import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import { initializeDatabase } from "@/database/db";

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function prepare() {
      try {
        await initializeDatabase();
        setIsReady(true);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : String(error)
        );
      }
    }

    prepare();
  }, []);

  if (error) {
    return (
      <View>
        <Text>Ошибка инициализации базы данных: {error}</Text>
      </View>
    );
  }

  if (!isReady) {
    return <ActivityIndicator />;
  }

  return ( 
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}