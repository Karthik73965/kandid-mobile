"use client"

import { useState } from "react"
import { View, Text, Alert } from "react-native"
import { useRouter } from "expo-router"
import { Button } from "../ui/Button"
import { Input } from "../ui/Input"
import { Checkbox } from "../ui/Checkbox"
import { useAppDispatch, useAppSelector } from "../../hooks/hooks"
import { sendOTP, clearError } from "../../store/slices/authSlice"

export function LoginForm() {
  const [phone, setPhone] = useState("")
  const [agreed, setAgreed] = useState(false)
  const dispatch = useAppDispatch()
  const router = useRouter()
  const { isLoading, error } = useAppSelector((state) => state.auth)

  const handleSubmit = async () => {
    if (!phone.trim()) {
      Alert.alert("Error", "Please enter your mobile number")
      return
    }

    if (!agreed) {
      Alert.alert("Error", "Please agree to Terms & Conditions and Privacy Policy")
      return
    }

    dispatch(clearError())

    try {
      await dispatch(sendOTP(phone)).unwrap()
      router.push("/auth/verify")
    } catch (error) {
      console.error("Failed to send OTPasdsad:", error)
    }
  }

  return (
    <View className="flex-1  max-w-[90%] justify-center items-center p-4">
      <View className=" rounded-2xl px-28 p-8 w-full max-w-md border border-gray-500">
        <View className="items-center mb-8">
          <Text className="text-2xl font-bold text-white mb-2">Login or Signup</Text>
          <View className="flex-row">
            <Text className="text-[#FFF100] font-medium">Welcome </Text>
            <Text className="text-white">to Kandid!</Text>
          </View>
        </View>

        <View className="space-y-6">
          <View>
            <Text className="text-gray-300 mb-2">Enter your mobile number :</Text>
            <View className="flex-row">
              <View className="bg-[#484848] rounded-l-lg px-3 py-3 border-r border-gray-400">
                <Text className="text-white">+91</Text>
              </View>
              <Input
                value={phone}
                onChangeText={setPhone}
                placeholder=""
                keyboardType="phone-pad"
              
                style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, borderLeftWidth: 0, width:"80%" }}
                error={!!error}
              />
            </View>
          </View>

          {error && <Text className="text-red-400 text-center">{error}</Text>}

          <View className="items-center">
            <Button onPress={handleSubmit} disabled={isLoading || !phone.trim() || !agreed} loading={isLoading}>
              {isLoading ? "Sending..." : "Send OTP"}
            </Button>
          </View>

          <View className="flex-row items-start space-x-2">
            <Checkbox
              checked={agreed}
              onPress={() => setAgreed(!agreed)}
              label={
                <View className="mt-1">
                  <Text className="text-gray-300 text-sm leading-snug">
                    <Text className="underline">Terms & Conditions</Text>
                    <Text> and </Text>
                    <Text className="underline">Privacy Policy</Text>
                  </Text>
                </View>
              }
            />
          </View>
        </View>
      </View>
    </View>
  )
}
