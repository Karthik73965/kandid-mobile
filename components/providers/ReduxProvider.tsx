import type React from "react"
import { Provider } from "react-redux"
import { PersistGate } from "redux-persist/integration/react"
import { View, ActivityIndicator } from "react-native"
import { store, persistor } from "../../store/store"

interface ReduxProviderProps {
  children: React.ReactNode
}

export default function ReduxProvider({ children }: ReduxProviderProps) {
  return (
    <Provider store={store}>
      <PersistGate
        loading={
          <View className="flex-1 justify-center items-center bg-[#2C2C2C]">
            <ActivityIndicator size="large" color="#FFF100" />
          </View>
        }
        persistor={persistor}
      >
        {children}
      </PersistGate>
    </Provider>
  )
}
