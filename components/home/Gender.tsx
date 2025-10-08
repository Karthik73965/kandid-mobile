"use client"

import { View, Text, TouchableOpacity, Image } from "react-native"
import type { Dispatch, SetStateAction } from "react"

interface GenderProps {
  gender: string
  setgender: Dispatch<SetStateAction<string>>;
}

export default function Gender({ gender, setgender }: GenderProps) {
  const categories = [
    {
      name: "women",
      imageUrl: require("../../assets/home/women.png"),
    },
    {
      name: "men",
      imageUrl: require("../../assets/home/men.png"),
    },
  ]

  return (
    <View className="flex-row gap-4 px-3 mb-3 w-full">
      {categories.map((item, idx) => (
        <TouchableOpacity
          key={idx}
          onPress={() => setgender(item.name)}
          className={`rounded-2xl relative h-auto overflow-hidden w-1/2 border-2 ${
            gender === item.name ? "border-white" : "border-transparent"
          }`}
        >
          <View
            className={`absolute inset-0 z-10 flex items-end justify-center pb-1.5 ${
              gender === item.name
                ? "bg-gradient-to-t from-black/40 to-transparent pb-2"
                : "bg-gradient-to-t from-black/60 to-transparent"
            }`}
          >
          </View>

          <Image source={ item.imageUrl } className="w-full h-32 object-cover relative z-0" resizeMode="cover" />
        </TouchableOpacity>
      ))}
    </View>
  )
}
