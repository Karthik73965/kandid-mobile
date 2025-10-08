"use client"

import { useEffect } from "react"
import { View, ActivityIndicator } from "react-native"
import { useRouter } from "expo-router"
import { useAppSelector } from "../hooks/hooks"

export default function IndexScreen() {
  const router = useRouter()
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth)

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        router.replace("/(tabs)")
      } else {
        router.replace("/auth/login")
      }
    }
  }, [isAuthenticated, isLoading, router])

  return (
    <View className="flex-1 justify-center items-center bg-[#2C2C2C]">
      <ActivityIndicator size="large" color="#FFF100" />
    </View>
  )
}
