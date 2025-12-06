import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import DashboardScreen from '../screens/dashboard/DashboardScreen';
import MastersScreen from '../screens/masters/MastersScreen';
import TaskScreen from '../screens/task/TaskScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';

const Tab = createBottomTabNavigator();

const TabIcon = ({ name, color, size }) => (
  <MaterialIcons name={name} size={size} color={color} />
);

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#eee',
          paddingTop: 5,
          paddingBottom: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginBottom: 5,
        },
      }}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <TabIcon name="dashboard" color={color} size={size || 24} />
          ),
        }}
      />
      <Tab.Screen 
        name="Masters" 
        component={MastersScreen}
        options={{
          tabBarLabel: 'Masters',
          tabBarIcon: ({ color, size }) => (
            <TabIcon name="category" color={color} size={size || 24} />
          ),
        }}
      />
      <Tab.Screen 
        name="Tasks" 
        component={TaskScreen}
        options={{
          tabBarLabel: 'Tasks',
          tabBarIcon: ({ color, size }) => (
            <TabIcon name="assignment" color={color} size={size || 24} />
          ),
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <TabIcon name="person" color={color} size={size || 24} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;
