"use client"

import { useState, useRef, useEffect } from "react"
import { View, Text, PanResponder, Animated, Dimensions } from "react-native"
import { ChevronLeft, ChevronRight, Shirt } from "lucide-react-native"

interface SwipeSliderProps {
  onAddToCart: () => void
  onBuyNow: () => void
}

export default function SwipeSlider({ onAddToCart, onBuyNow }: SwipeSliderProps) {
  const [sliderWidth, setSliderWidth] = useState(0)
  const dragPosition = useRef(new Animated.Value(0)).current
  const [currentPosition, setCurrentPosition] = useState(0)

  useEffect(() => {
    const screenWidth = Dimensions.get("window").width
    const calculatedWidth = Math.min(screenWidth - 80, 400) // Max width 400, padding 40 each side
    setSliderWidth(calculatedWidth - 48) // Subtract button width
    dragPosition.setValue(calculatedWidth / 2 - 24) // Center position
    setCurrentPosition(calculatedWidth / 2 - 24)
  }, [])

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      dragPosition.setOffset(currentPosition)
      dragPosition.setValue(0)
    },
    onPanResponderMove: (_, gestureState) => {
      const newPosition = Math.max(0, Math.min(gestureState.dx, sliderWidth))
      dragPosition.setValue(newPosition)
    },
    onPanResponderRelease: (_, gestureState) => {
      dragPosition.flattenOffset()
      const finalPosition = currentPosition + gestureState.dx
      const clampedPosition = Math.max(0, Math.min(finalPosition, sliderWidth))

      const threshold = sliderWidth * 0.8

      if (clampedPosition < sliderWidth * 0.2) {
        // Swiped left - Add to Cart
        onAddToCart()
        Animated.timing(dragPosition, {
          toValue: 0,
          duration: 200,
          useNativeDriver: false,
        }).start(() => {
          setTimeout(() => {
            const centerPosition = sliderWidth / 2
            Animated.timing(dragPosition, {
              toValue: centerPosition,
              duration: 200,
              useNativeDriver: false,
            }).start()
            setCurrentPosition(centerPosition)
          }, 200)
        })
      } else if (clampedPosition > threshold) {
        // Swiped right - Buy Now
        onBuyNow()
        Animated.timing(dragPosition, {
          toValue: sliderWidth,
          duration: 200,
          useNativeDriver: false,
        }).start(() => {
          setTimeout(() => {
            const centerPosition = sliderWidth / 2
            Animated.timing(dragPosition, {
              toValue: centerPosition,
              duration: 200,
              useNativeDriver: false,
            }).start()
            setCurrentPosition(centerPosition)
          }, 200)
        })
      } else {
        // Return to center
        const centerPosition = sliderWidth / 2
        Animated.timing(dragPosition, {
          toValue: centerPosition,
          duration: 200,
          useNativeDriver: false,
        }).start()
        setCurrentPosition(centerPosition)
      }
    },
  })

  return (
    <View className="absolute bottom-0 left-0 right-0 bg-[#1A1A1C] rounded-t-3xl p-4 z-50">
      <View className="flex items-center">
        <View
          className="relative bg-[#282828] rounded-full h-14 flex-row items-center px-6 overflow-hidden"
          style={{ width: sliderWidth + 48 }}
          onLayout={(event) => {
            const { width } = event.nativeEvent.layout
            setSliderWidth(width - 48)
          }}
        >
          {/* Left side - Add to Cart */}
          <View className="flex-1 flex-row items-center justify-between">
            <Animated.Text
              className="text-white text-xs font-medium"
              style={{
                opacity: dragPosition.interpolate({
                  inputRange: [0, sliderWidth],
                  outputRange: [1, 0],
                  extrapolate: "clamp",
                }),
              }}
            >
              Add to cart
            </Animated.Text>
            <Animated.View
              className="flex-row gap-1"
              style={{
                opacity: dragPosition.interpolate({
                  inputRange: [0, sliderWidth],
                  outputRange: [1, 0],
                  extrapolate: "clamp",
                }),
              }}
            >
              <ChevronLeft size={16} color="#ffffff" />
              <ChevronLeft size={16} color="#ffffff" />
            </Animated.View>
          </View>

          {/* Right side - Buy Now */}
          <View className="flex-1 flex-row items-center justify-between">
            <Animated.View
              className="flex-row gap-1"
              style={{
                opacity: dragPosition.interpolate({
                  inputRange: [0, sliderWidth],
                  outputRange: [0, 1],
                  extrapolate: "clamp",
                }),
              }}
            >
              <ChevronRight size={16} color="#ffffff" />
              <ChevronRight size={16} color="#ffffff" />
            </Animated.View>
            <Animated.Text
              className="text-white text-xs font-medium"
              style={{
                opacity: dragPosition.interpolate({
                  inputRange: [0, sliderWidth],
                  outputRange: [0, 1],
                  extrapolate: "clamp",
                }),
              }}
            >
              Buy Now
            </Animated.Text>
          </View>

          {/* Draggable Button */}
          <Animated.View
            className="absolute w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center"
            style={{
              left: dragPosition,
            }}
            {...panResponder.panHandlers}
          >
            <Shirt size={24} color="#000000" />
          </Animated.View>
        </View>
      </View>

      {/* Instructions */}
      <Text className="text-center text-gray-400 text-xs mt-2">Slide to choose</Text>
    </View>
  )
}
