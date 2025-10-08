"use client"

import { View, TouchableOpacity, Text } from "react-native"
import { Search } from "lucide-react-native"
import { useState } from "react"
import SearchOverlay from "./SearchOverlay"

export const SearchBar = () => {
  const [showSearchOverlay, setShowSearchOverlay] = useState(false)

  return (
    <View className="px-3 my-2">
      <TouchableOpacity
        onPress={() => setShowSearchOverlay(true)}
        className="flex-row items-center bg-zinc-800 h-[40px] rounded-full px-4 py-2 w-full"
      >
        <Search color="#a1a1aa" size={20} className="mr-2" />
        <Text className="text-zinc-400 text-sm flex-1 ml-2">Search clothes, brands</Text>
      </TouchableOpacity>

      {showSearchOverlay && <SearchOverlay onClose={() => setShowSearchOverlay(false)} />}
    </View>
  )
}
