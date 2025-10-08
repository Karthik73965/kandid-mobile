"use client"

import { Modal, View, Text, TouchableOpacity, SafeAreaView } from "react-native"
import { X } from "lucide-react-native"

interface SortModalProps {
  visible: boolean
  currentSort: string
  onSortChange: (sort: "REL" | "ASC" | "DSC") => void
  onClose: () => void
}

const sortOptions = [
  { value: "REL", label: "Relevance" },
  { value: "ASC", label: "Price: Low to High" },
  { value: "DSC", label: "Price: High to Low" },
]

export default function SortModal({ visible, currentSort, onSortChange, onClose }: SortModalProps) {
  const handleSortSelect = (sortValue: string) => {
    onSortChange(sortValue as "REL" | "ASC" | "DSC")
    onClose()
  }

  return (
    <Modal visible={visible} transparent={true} animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/50">
        <SafeAreaView>
          <View className="bg-[#1e1e1e] rounded-t-2xl p-6">
            {/* Header */}
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-lg font-semibold text-white">Sort By</Text>
              <TouchableOpacity onPress={onClose}>
                <X size={24} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            {/* Sort Options */}
            <View className="space-y-4">
              {sortOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => handleSortSelect(option.value)}
                  className="flex-row items-center justify-between p-3 rounded-lg"
                  activeOpacity={0.7}
                >
                  <Text className="text-white text-base">{option.label}</Text>
                  <View
                    className={`w-5 h-5 border-2 rounded-full flex items-center justify-center ${
                      currentSort === option.value ? "border-[#FFF100] bg-[#FFF100]" : "border-gray-400"
                    }`}
                  >
                    {currentSort === option.value && <View className="w-2 h-2 rounded-full bg-black" />}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  )
}
