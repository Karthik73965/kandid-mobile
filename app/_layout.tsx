"use client"
import { Stack } from "expo-router"
import Toast from "react-native-toast-message"
import ReduxProvider from "../components/providers/ReduxProvider"
import AuthGuard from "../components/auth/AuthGuard"

export default function RootLayout() {
  return (
    <ReduxProvider>
      <AuthGuard>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: "#2C2C2C" },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="auth" />
        </Stack>
      </AuthGuard>
      <Toast />
    </ReduxProvider>
  )
}
