import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getStatuses } from '../../services/master.service';


const WelcomeScreen = () => {
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigation = useNavigation();

  const handleLevelPress = (level) => {
    navigation.navigate('MatchGame', { level });
  };

  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const response = await getStatuses();
        setStatuses(response.data || []);
      } catch (err) {
        setError('Failed to load levels');
      } finally {
        setLoading(false);
      }
    };
    fetchStatuses();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>Welcome!</Text>
      <Text style={styles.message}>You have started the game.</Text>
      <View style={{ height: 24 }} />
      {loading ? (
        <ActivityIndicator size="large" color="#2196F3" />
      ) : error ? (
        <Text style={{ color: 'red', fontSize: 16 }}>{error}</Text>
      ) : (
        <ScrollView contentContainerStyle={{ alignItems: 'center' }}>
          {statuses.length === 0 ? (
            <Text style={{ fontSize: 16, color: '#666' }}>No levels found.</Text>
          ) : (
            statuses.map((status, idx) => (
              <TouchableOpacity key={status._id || idx} onPress={() => handleLevelPress(status)}>
                <View style={styles.levelCard}>
                  <Text style={styles.levelText}>Level {idx + 1}: {status.name}</Text>
                  {status.description ? (
                    <Text style={styles.levelDesc}>{status.description}</Text>
                  ) : null}
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
  },
  welcome: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#2196F3',
    textAlign: 'center',
  },
  message: {
    fontSize: 18,
    color: '#333',
    textAlign: 'center',
  },
  levelCard: {
    backgroundColor: '#F5F7FB',
    borderRadius: 10,
    padding: 16,
    marginVertical: 8,
    width: '100%',
    alignItems: 'center',
    elevation: 2,
  },
  levelText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 4,
  },
  levelDesc: {
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
  },
  catSection: {
    marginTop: 24,
    width: '100%',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 16,
  },
  catTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  catCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 12,
    marginVertical: 6,
    width: '100%',
    alignItems: 'center',
    elevation: 1,
  },
  catName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 2,
  },
  catDesc: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
  },
});

export default WelcomeScreen;
