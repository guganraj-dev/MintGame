import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const MastersScreen = ({ navigation }) => {
  const masterItems = [
    {
      id: 1,
      title: 'Category Master',
      description: 'Manage categories for tasks and items',
      icon: 'category',
      color: '#4CAF50',
      screen: 'CategoryMaster',
    },
    {
      id: 2,
      title: 'Status Master',
      description: 'Manage status options',
      icon: 'flag',
      color: '#2196F3',
      screen: 'StatusMaster',
    },
    {
      id: 3,
      title: 'Priority Master',
      description: 'Manage priority levels',
      icon: 'priority-high',
      color: '#FF9800',
      screen: 'PriorityMaster',
    },
    {
      id: 4,
      title: 'Department Master',
      description: 'Manage departments',
      icon: 'business',
      color: '#9C27B0',
      screen: 'DepartmentMaster',
    },
  ];

  const MasterCard = ({ item }) => (
    <TouchableOpacity
      style={styles.masterCard}
      onPress={() => navigation.navigate(item.screen)}
    >
      <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
        <MaterialIcons name={item.icon} size={32} color={item.color} />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardDescription}>{item.description}</Text>
      </View>
      <MaterialIcons name="chevron-right" size={24} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Masters</Text>
          <Text style={styles.headerSubtitle}>Manage your master data</Text>
        </View>

        {/* Master Cards */}
        <View style={styles.cardsContainer}>
          {masterItems.map((item) => (
            <MasterCard key={item.id} item={item} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  cardsContainer: {
    gap: 12,
  },
  masterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    color: '#666',
  },
});

export default MastersScreen;
