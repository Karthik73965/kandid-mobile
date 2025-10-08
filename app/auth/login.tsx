import { SafeAreaView } from "react-native"
import Background from "../../components/ui/Background"
import { LoginForm } from "../../components/auth/LoginForm"

export default function LoginScreen() {
  return (
    <Background>
      <SafeAreaView className="flex-1">
        <LoginForm />
      </SafeAreaView>
    </Background>
  )
}
