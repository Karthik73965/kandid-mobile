"use client"

import { useState } from "react"
import { View, Text, TouchableOpacity, TextInput, Modal, Image } from "react-native"

interface RatingModalProps {
  orderId: string
  onSubmit: (orderId: string, rating: number, feedback: string) => void
  onClose: () => void
  visible: boolean
}

export default function RatingModal({ orderId, onSubmit, onClose, visible }: RatingModalProps) {
  const [rating, setRating] = useState(0)
  const [feedback, setFeedback] = useState("")

  const handleSubmit = () => {
    if (rating === 0) {
      alert("Please select a rating")
      return
    }
    onSubmit(orderId, rating, feedback)
  }

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View className="flex-1 bg-black/50 justify-center items-center px-4">
        <View className="bg-[#1e1e1e] rounded-lg p-6 w-full max-w-sm">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-white">Rate Your Order</Text>
            <TouchableOpacity onPress={onClose}>
              {/* <Image source={require("../../assets/x.png")} className="w-5 h-5" tintColor="#9CA3AF" /> */}
            </TouchableOpacity>
          </View>

          <Text className="text-gray-400 text-sm mb-6">How was your shopping experience?</Text>

          {/* Star Rating */}
          <View className="flex-row justify-center space-x-2 mb-6">
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => setRating(star)}>
                {/* <Image
                  source={require("../../assets/star.png")}
                  className="w-8 h-8"
                  tintColor={star <= rating ? "#FBBF24" : "#6B7280"}
                /> */}
              </TouchableOpacity>
            ))}
          </View>

          {/* Feedback */}
          <TextInput
            value={feedback}
            onChangeText={setFeedback}
            placeholder="Share your feedback (optional)"
            placeholderTextColor="#9CA3AF"
            className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white mb-6"
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />

          <View className="flex-row space-x-3">
            <TouchableOpacity onPress={onClose} className="flex-1 bg-gray-600 py-3 rounded-lg">
              <Text className="text-white font-semibold text-center">Skip</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSubmit} className="flex-1 bg-yellow-400 py-3 rounded-lg">
              <Text className="text-black font-semibold text-center">Submit Rating</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  )
}
