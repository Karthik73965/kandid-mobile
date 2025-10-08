import type React from "react"
import { ImageBackground, View, StyleSheet } from "react-native"

interface BackgroundProps {
  children: React.ReactNode
}

export default function Background({ children }: BackgroundProps) {
  return (
    <ImageBackground
      source={require("../../assets/bg.png")} // Make sure to add bg.png to assets folder
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.overlay}>{children}</View>
    </ImageBackground>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    backgroundColor:"#171717"
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
})
