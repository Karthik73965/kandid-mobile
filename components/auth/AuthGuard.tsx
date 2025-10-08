"use client"

import type React from "react"

import { useEffect } from "react"
import { View, ActivityIndicator } from "react-native"
import { useRouter, useSegments } from "expo-router"
import { useAppDispatch, useAppSelector } from "../../hooks/hooks"
import { validateToken } from "../../store/slices/authSlice"

interface AuthGuardProps {
  children: React.ReactNode
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const segments = useSegments()
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth)

  useEffect(() => {
    // Validate token on app start
    dispatch(validateToken())
  }, [dispatch])

  useEffect(() => {
    const inAuthGroup = segments[0] === "auth"

    if (!isLoading) {
      if (!isAuthenticated && !inAuthGroup) {
        // Redirect to login if not authenticated and not in auth group
        router.replace("/auth/login")
      } else if (isAuthenticated && inAuthGroup) {
        // Redirect to main app if authenticated and in auth group
        router.replace("/(tabs)")
      }
    }
  }, [isAuthenticated, isLoading, segments, router])

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-[#2C2C2C]">
        <ActivityIndicator size="large" color="#FFF100" />
      </View>
    )
  }

  return <>{children}</>
}
