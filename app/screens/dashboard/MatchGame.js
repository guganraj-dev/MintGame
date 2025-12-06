import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { getCategoriesByLevel } from '../../services/master.service';

const MatchGame = ({ route }) => {
  const { level } = route.params;
  const [categories, setCategories] = useState([]);
  console.log("Level in MatchGame:", categories);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const cats = await getCategoriesByLevel(level._id);
        // Explicitly sort by createdAt ascending (oldest first)
        const sorted = (cats.data || []).slice().sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        setCategories(sorted);
      } catch (err) {
        setError('Failed to load categories');
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, [level]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Categories for {level.name}</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#2196F3" />
      ) : error ? (
        <Text style={{ color: 'red', fontSize: 16 }}>{error}</Text>
      ) : categories.length === 0 ? (
        <Text style={{ fontSize: 16, color: '#666' }}>No categories found.</Text>
      ) : (
        <ScrollView contentContainerStyle={{ alignItems: 'center' }}>
          {categories.map((cat) => (
            <View key={cat._id} style={styles.catCard}>
              <Text style={styles.catName}>{cat.name}</Text>
              {cat.description ? (
                <Text style={styles.catDesc}>{cat.description}</Text>
              ) : null}
              {cat.createdAt ? (
                <Text style={styles.catDate}>
                  Created: {new Date(cat.createdAt).toLocaleString()}
                </Text>
              ) : null}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 16,
    textAlign: 'center',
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
  catDate: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
  },
});

export default MatchGame;
