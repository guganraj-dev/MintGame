import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import {
  Platform,
  StatusBar,
  LogBox,
} from 'react-native'
import Toast from 'react-native-toast-message'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import 'react-native-gesture-handler'
import AppNavigator from './navigation/AppNavigator'
import { navigationRef } from './navigation/NavigationService'

const App = () => {
  React.useEffect(() => {
    LogBox.ignoreAllLogs()
    console.disableYellowBox = true

    if (Platform.OS === 'android') {
      StatusBar.setBackgroundColor('#fff')
      StatusBar.setBarStyle('dark-content')
    }
  }, [])

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer ref={navigationRef}>
        <AppNavigator />
        <Toast
          position='top'
          visibilityTime={2000}
          autoHide={true}
          topOffset={40}
        />
      </NavigationContainer>
    </GestureHandlerRootView>
  )
}

export default App


