"use client"

import { useState, useEffect, useRef } from "react"
import { View, Image, ScrollView, Dimensions } from "react-native"

const slides = [
  {
    id: 1,
    imageUrl: require("../../assets/homeSlider1.png"), // local PNG
  },
  {
    id: 2,
    imageUrl: require("../../assets/homeSlider1.png"), // local PNG
  },
  {
    id: 3,
    imageUrl: require("../../assets/homeSlider1.png"), // local PNG
  },
]

const { width } = Dimensions.get("window")

export default function ImageSlider() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const scrollViewRef = useRef<ScrollView>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      const nextIndex = (currentIndex + 1) % slides.length
      setCurrentIndex(nextIndex)
      scrollViewRef.current?.scrollTo({
        x: nextIndex * width,
        animated: true,
      })
    }, 3000)

    return () => clearInterval(interval)
  }, [currentIndex])

  const handleScroll = (event: any) => {
    const scrollPosition = event.nativeEvent.contentOffset.x
    const index = Math.round(scrollPosition / width)
    setCurrentIndex(index)
  }

  return (
    <View className="px-3 mx-auto rounded-xl overflow-hidden">
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        className="rounded-xl"
      >
        {slides.map((slide, index) => (
          <Image
            key={slide.id}
            source={ slide.imageUrl }
            style={{ width: width - 24, height: 200 }}
            className="rounded-xl"
            resizeMode="cover"
          />
        ))}
      </ScrollView>

      {/* Custom Indicators */}
      <View className="flex-row justify-center mt-2">
        {slides.map((_, index) => (
          <View
            key={index}
            className={`mx-1 h-1.5 rounded-full bg-white transition-all ${index === currentIndex ? "w-5" : "w-1.5"}`}
          />
        ))}
      </View>
    </View>
  )
}
