import { SafeAreaView } from "react-native"
import Background from "../../components/ui/Background"
import { OTPVerification } from "../../components/auth/OTPVerification"

export default function VerifyScreen() {
  return (
    <Background>
      <SafeAreaView className="flex-1">
        <OTPVerification />
      </SafeAreaView>
    </Background>
  )
}
