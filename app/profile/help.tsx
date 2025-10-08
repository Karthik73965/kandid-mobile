"use client"
import { View, Text, TouchableOpacity, Linking, ScrollView } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"

const HelpSupport = () => {
  const router = useRouter()

  const handlePhoneCall = () => {
    Linking.openURL("tel:+919305709846")
  }

  const handleEmail = () => {
    Linking.openURL("mailto:keshav@kandid.me")
  }

  return (
    <>
      <ScrollView className="flex-1 text-white">
        <View className="flex-row items-center justify-between p-4 pt-12">
          <TouchableOpacity onPress={() => router.back()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-lg font-semibold">Help & Support</Text>
          <View className="w-8" />
        </View>

        <View className="min-h-[50vh] text-white p-6 rounded-lg mt-4 max-w-4xl mx-auto">
          <Text className="text-3xl font-bold mb-6 text-white text-center">About Us</Text>

          <View className="space-y-4">
            <Text className="text-lg leading-relaxed text-white text-left">
              With the rise of instant deliveries, the way we shop has changed forever. Everyone now expects everything
              at their doorstep in minutes — including fashion. But today's quick commerce apps feel like hypermarkets,
              cluttered with groceries, electronics, and stationery. Fashion deserves its own space.
            </Text>

            <Text className="text-lg leading-relaxed text-white text-left mt-4">
              That's why we're building <Text className="font-bold">Kandid</Text> — India's first fashion-focused quick
              commerce platform. We deliver curated styles to Gen Z and young millennials in just 60 minutes, with a
              unique <Text className="font-bold">Try & Buy</Text> option. Whether you're trend-conscious and chasing the
              latest looks, or fit-conscious and unsure if something will suit you — Kandid lets you try, decide, and
              buy instantly.
            </Text>

            <Text className="text-lg leading-relaxed text-white text-left mt-4">
              At Kandid, we're not just delivering clothes. We're reimagining how India shops for fashion — faster,
              smarter, and more curated.
            </Text>

            <View className="mt-6">
              <Text className="text-lg font-medium text-white text-center mb-4">📞 For queries call us on:</Text>
              <TouchableOpacity onPress={handlePhoneCall} className="mb-4">
                <Text className="text-blue-400 underline text-center text-lg">+91 93057 09846</Text>
              </TouchableOpacity>

              <Text className="text-lg font-medium text-white text-center mb-2">✉️ Send your query to:</Text>
              <TouchableOpacity onPress={handleEmail}>
                <Text className="text-blue-400 underline text-center text-lg">keshav@kandid.me</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </>
  )
}

export default HelpSupport
