import React, { useState, useEffect } from 'react'
import { ActivityIndicator, View, StyleSheet } from 'react-native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import AsyncStorage from '@react-native-async-storage/async-storage'

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen'
import SignupScreen from '../screens/auth/SignupScreen'

// Tab Navigator
import TabNavigator from './TabNavigator'

// Master Screens
import CategoryMasterScreen from '../screens/masters/CategoryMasterScreen'
import StatusMasterScreen from '../screens/masters/StatusMasterScreen'
import PriorityMasterScreen from '../screens/masters/StatusMasterScreen'
import DepartmentMasterScreen from '../screens/masters/DepartmentMasterScreen'
import WelcomeScreen from '../screens/dashboard/WelcomeScreen'
import MatchGame from '../screens/dashboard/MatchGame'

import { authService } from '../services/auth.service'

const Stack = createNativeStackNavigator()

const AppNavigator = () => {
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    checkAuthStatus()
  }, [])

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('accessToken')
      if (token) {
        // Verify token is still valid
        try {
          const response = await authService.verifyToken()
          if (response.success) {
            setIsAuthenticated(true)
          } else {
            // Token invalid, clear storage
            await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'userData'])
            setIsAuthenticated(false)
          }
        } catch (error) {
          // Token verification failed, clear storage
          await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'userData'])
          setIsAuthenticated(false)
        }
      } else {
        setIsAuthenticated(false)
      }
    } catch (error) {
      console.error('Auth check error:', error)
      setIsAuthenticated(false)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    )
  }

  return (
    <Stack.Navigator
      initialRouteName={isAuthenticated ? "MainApp" : "LoginScreen"}
      screenOptions={{
        headerShown: false,
      }}
    >
      {/* Auth Screens */}
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
      <Stack.Screen name="SignupScreen" component={SignupScreen} />
      
      {/* Main App with Bottom Tabs */}
      <Stack.Screen name="MainApp" component={TabNavigator} />
      
      {/* Master Detail Screens */}
      <Stack.Screen 
        name="CategoryMaster" 
        component={CategoryMasterScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="StatusMaster" 
        component={StatusMasterScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="PriorityMaster" 
        component={PriorityMasterScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="DepartmentMaster" 
        component={DepartmentMasterScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Welcome" 
        component={WelcomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MatchGame"
        component={MatchGame}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  )
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
})

export default AppNavigator


