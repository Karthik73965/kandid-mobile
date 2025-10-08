import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  PanResponder,
  Dimensions,
  Image,
  Animated,
} from "react-native";

interface SwipeCheckoutSliderProps {
  onCheckout: () => void;
  amt: number;
}

const { width: screenWidth } = Dimensions.get("window");
const SLIDER_WIDTH = Math.min(screenWidth - 32, 400); // 16px padding on each side, max 400px
const BUTTON_WIDTH = 64; // 16 * 4 = 64px (w-16)
const SLIDER_HEIGHT = 48; // 12 * 4 = 48px (h-12)
const MAX_DRAG_DISTANCE = SLIDER_WIDTH - BUTTON_WIDTH - 8; // 8px for padding

export default function SwipeCheckoutSlider({
  onCheckout,
  amt,
}: SwipeCheckoutSliderProps) {
  const [isCompleted, setIsCompleted] = useState(false);
  const translateX = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  const handleCheckout = () => {
    setIsCompleted(true);
    onCheckout();
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderGrant: () => {
        // Start drag - scale up
        Animated.spring(scale, {
          toValue: 1.1,
          useNativeDriver: true,
        }).start();
      },
      onPanResponderMove: (evt, gestureState) => {
        // Update position during drag
        const clampedX = Math.max(
          0,
          Math.min(gestureState.dx, MAX_DRAG_DISTANCE)
        );
        translateX.setValue(clampedX);
      },
      onPanResponderRelease: () => {
        // End drag - scale back down
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
        }).start();

        const currentValue = (translateX as any)._value;
        const threshold = MAX_DRAG_DISTANCE * 0.8; // 80% threshold

        if (currentValue > threshold) {
          // Complete checkout
          Animated.timing(translateX, {
            toValue: MAX_DRAG_DISTANCE,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            handleCheckout();
          });
        } else {
          // Return to start
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
      onPanResponderTerminationRequest: () => false,
    })
  ).current;

  // Reset component when amount changes
  useEffect(() => {
    setIsCompleted(false);
    Animated.spring(translateX, {
      toValue: 0,
      useNativeDriver: true,
    }).start();
  }, [amt]);

  return (
    <View className="absolute bottom-2 left-0 right-0 p-4 z-50">
      <View className="flex justify-center items-center">
        <View
          className="relative bg-[#FFF100] rounded-full h-12 flex items-center overflow-hidden"
          style={{ width: SLIDER_WIDTH }}
        >
          {/* Background Text */}
          <View className="absolute inset-0 flex items-center my-3 justify-center">
            <View className="flex items-center">
              <Text className="text-black text-xl font-semibold">
                Check out ₹{amt}
              </Text>
            </View>
          </View>

          {/* Draggable Button */}
          <Animated.View
            className="absolute rounded-full shadow-lg flex items-center justify-center"
            style={[
              {
                width: BUTTON_WIDTH,
                height: BUTTON_WIDTH - 8, // slightly smaller height
                left: 4, // 1 * 4 = 4px padding from left
              },
              {
                transform: [{ translateX: translateX }, { scale: scale }],
              },
            ]}
            {...panResponder.panHandlers}
          >
            <Image
              source={require("../../assets/checkout.png")} // Update path to your PNG file
           className="w-full -mt-1"
              resizeMode="contain"
            />
          </Animated.View>
        </View>
      </View>
    </View>
  );
}
