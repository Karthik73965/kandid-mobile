import { View, Image } from "react-native"

export default function Usp() {
  return (
    <View className="flex-row justify-between px-3 mb-5">
      {/* Try Buy */}
      <View className="flex-1 items-center justify-center">
        <Image
          source={require("../../assets/usp/tryandbuy.png")}
          className="w-20 h-20"
          resizeMode="contain"
        />
      </View>

      {/* Fit */}
      <View className="flex-1 items-center justify-center">
        <Image
          source={require("../../assets/usp/fit.png")}
          className="w-20 h-20"
          resizeMode="contain"
        />
      </View>

      {/* Return */}
      <View className="flex-1 items-center justify-center">
        <Image
          source={require("../../assets/usp/return.png")}
          className="w-20 h-20"
          resizeMode="contain"
        />
      </View>
    </View>
  )
}
