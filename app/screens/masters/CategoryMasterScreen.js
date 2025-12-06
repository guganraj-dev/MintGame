import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Modal,
  Image,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { launchImageLibrary } from 'react-native-image-picker';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getImageUrl,
  getStatuses,
} from '../../services/master.service';

const CategoryMasterScreen = ({ navigation }) => {
  const [categories, setCategories] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [imagePreviewVisible, setImagePreviewVisible] = useState(false);
  const [previewImages, setPreviewImages] = useState([]);
  const [currentPreviewIndex, setCurrentPreviewIndex] = useState(0);
  const [error, setError] = useState(null);

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
    fetchStatuses();
  }, []);

  const fetchStatuses = async () => {
    try {
      const response = await getStatuses();
      setStatuses(response.data || []);
    } catch (error) {
      console.error('Error fetching statuses:', error);
    }
  };

  // Show error alert after component is mounted
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        Alert.alert('Error', error);
        setError(null);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await getCategories();
      setCategories(response.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setError(error.message || 'Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchCategories();
    setRefreshing(false);
  }, []);

  const handleAdd = () => {
    setEditItem(null);
    setFormData({ name: '', description: '' });
    setSelectedImages([]);
    setExistingImages([]);
    setModalVisible(true);
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setFormData({ name: item.name, description: item.description });
    setSelectedImages([]);
    setExistingImages(item.images || []);
    setModalVisible(true);
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCategory(item._id);
              setCategories(categories.filter((c) => c._id !== item._id));
              Alert.alert('Success', 'Category deleted successfully');
            } catch (error) {
              Alert.alert('Error', error.message || 'Failed to delete category');
            }
          },
        },
      ],
    );
  };

  const handleSave = async () => {
    console.log('handleSave called');
    console.log('formData:', formData);
    console.log('selectedImages:', selectedImages);
    console.log('existingImages:', existingImages);
    
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter category name');
      return;
    }

    try {
      setSaving(true);
      if (editItem) {
        console.log('Updating category:', editItem._id);
        const response = await updateCategory(editItem._id, formData, selectedImages, existingImages);
        console.log('Update response:', response);
        setCategories(
          categories.map((c) =>
            c._id === editItem._id ? response.data : c
          )
        );
        Alert.alert('Success', 'Category updated successfully');
      } else {
        console.log('Creating new category...');
        const response = await createCategory(formData, selectedImages);
        console.log('Create response:', response);
        setCategories([response.data, ...categories]);
        Alert.alert('Success', 'Category created successfully');
      }
      setModalVisible(false);
      setSelectedImages([]);
      setExistingImages([]);
    } catch (error) {
      console.log('Save error:', error);
      console.log('Error message:', error.message);
      console.log('Error response:', error.response);
      Alert.alert('Error', error.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const pickImages = () => {
    console.log('pickImages called');
    const totalImages = existingImages.length + selectedImages.length;
    console.log('Total images:', totalImages);
    
    if (totalImages >= 2) {
      Alert.alert('Limit Reached', 'You can only add up to 2 images');
      return;
    }

    const remainingSlots = 2 - totalImages;
    console.log('Remaining slots:', remainingSlots);

    console.log('Launching image library...');
    launchImageLibrary(
      {
        mediaType: 'photo',
        selectionLimit: remainingSlots,
        quality: 0.8,
      },
      (response) => {
        console.log('Image picker response:', JSON.stringify(response, null, 2));
        if (response.didCancel) {
          console.log('User cancelled image picker');
          return;
        }
        if (response.errorCode) {
          console.log('Image picker error:', response.errorCode, response.errorMessage);
          Alert.alert('Error', response.errorMessage || 'Failed to pick image');
          return;
        }
        if (response.assets) {
          console.log('Selected assets:', response.assets.length);
          setSelectedImages([...selectedImages, ...response.assets]);
        }
      }
    );
  };

  const removeSelectedImage = (index) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index) => {
    setExistingImages(existingImages.filter((_, i) => i !== index));
  };

  const openImagePreview = (images, index = 0) => {
    setPreviewImages(images);
    setCurrentPreviewIndex(index);
    setImagePreviewVisible(true);
  };

  const renderItem = ({ item }) => {
    console.log('Rendering item:', item);
    // Find linked status by levelId
    const linkedStatus = statuses.find(s => s._id === item.levelId);
    return (
      <View style={styles.card}>
        <View style={[styles.colorIndicator, { backgroundColor: item.color || '#4CAF50' }]} />
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.cardDescription}>{item.description}</Text>
          {linkedStatus && (
            <Text style={styles.linkedStatus}>
              Linked Status: {linkedStatus.name}
            </Text>
          )}
          {/* Display images */}
          {item.images && item.images.length > 0 && (
            <View style={styles.cardImagesContainer}>
              {item.images.map((img, idx) => (
                
                <TouchableOpacity
                  key={idx}
                  onPress={() => openImagePreview(item.images.map(getImageUrl), idx)}
                >
                  <Image
                    source={{ uri: getImageUrl(img) }}
                    style={styles.cardImage}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleEdit(item)}>
            <MaterialIcons name="edit" size={20} color="#2196F3" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item)}>
            <MaterialIcons name="delete" size={20} color="#D32F2F" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading && categories.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Category Master</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading categories...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Category Master</Text>
        <TouchableOpacity onPress={handleAdd}>
          <MaterialIcons name="add" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={categories}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="category" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No categories found</Text>
          </View>
        }
      />

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={styles.modalScrollContent}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                {editItem ? 'Edit Category' : 'Add Category'}
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Category Name"
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
              />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Description"
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                multiline
                numberOfLines={3}
              />
              
              {/* Image Section */}
              <Text style={styles.imageLabel}>Images (Max 2)</Text>
              <View style={styles.imagesContainer}>
                {/* Existing Images */}
                {existingImages.map((img, idx) => (
                  <View key={`existing-${idx}`} style={styles.imageWrapper}>
                    <Image
                      source={{ uri: getImageUrl(img) }}
                      style={styles.selectedImage}
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      style={styles.removeImageBtn}
                      onPress={() => removeExistingImage(idx)}
                    >
                      <MaterialIcons name="close" size={16} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ))}
                
                {/* Newly Selected Images */}
                {selectedImages.map((img, idx) => (
                  <View key={`selected-${idx}`} style={styles.imageWrapper}>
                    <Image
                      source={{ uri: img.uri }}
                      style={styles.selectedImage}
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      style={styles.removeImageBtn}
                      onPress={() => removeSelectedImage(idx)}
                    >
                      <MaterialIcons name="close" size={16} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ))}
                
                {/* Add Image Button */}
                {(existingImages.length + selectedImages.length) < 2 && (
                  <TouchableOpacity style={styles.addImageBtn} onPress={pickImages}>
                    <MaterialIcons name="add-photo-alternate" size={32} color="#007AFF" />
                    <Text style={styles.addImageText}>Add</Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.cancelBtn]}
                  onPress={() => setModalVisible(false)}
                  disabled={saving}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.saveBtn]}
                  onPress={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.saveBtnText}>Save</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Image Preview Modal */}
      <Modal visible={imagePreviewVisible} transparent animationType="fade">
        <View style={styles.previewOverlay}>
          <TouchableOpacity
            style={styles.previewCloseBtn}
            onPress={() => setImagePreviewVisible(false)}
          >
            <MaterialIcons name="close" size={30} color="#fff" />
          </TouchableOpacity>
          {previewImages.length > 0 && (
            <Image
              source={{ uri: previewImages[currentPreviewIndex] }}
              style={styles.previewImage}
              resizeMode="contain"
            />
          )}
          {previewImages.length > 1 && (
            <View style={styles.previewNav}>
              <TouchableOpacity
                onPress={() => setCurrentPreviewIndex(currentPreviewIndex === 0 ? previewImages.length - 1 : currentPreviewIndex - 1)}
                style={styles.previewNavBtn}
              >
                <MaterialIcons name="chevron-left" size={40} color="#fff" />
              </TouchableOpacity>
              <Text style={styles.previewCounter}>
                {currentPreviewIndex + 1} / {previewImages.length}
              </Text>
              <TouchableOpacity
                onPress={() => setCurrentPreviewIndex((currentPreviewIndex + 1) % previewImages.length)}
                style={styles.previewNavBtn}
              >
                <MaterialIcons name="chevron-right" size={40} color="#fff" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  linkedStatus: {
    fontSize: 13,
    color: '#007AFF',
    marginTop: 4,
    fontStyle: 'italic',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  colorIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 12,
    position: 'absolute',
    left: 0,
    top: 16,
  },
  cardContent: {
    marginLeft: 16,
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  cardDescription: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  cardImagesContainer: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 8,
  },
  cardImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  cardActions: {
    flexDirection: 'row',
    position: 'absolute',
    right: 16,
    top: 16,
  },
  actionBtn: {
    padding: 8,
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  imageLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  imagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  imageWrapper: {
    position: 'relative',
  },
  selectedImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removeImageBtn: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#D32F2F',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addImageBtn: {
    width: 80,
    height: 80,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addImageText: {
    fontSize: 12,
    color: '#007AFF',
    marginTop: 4,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  cancelBtn: {
    backgroundColor: '#f0f0f0',
  },
  cancelBtnText: {
    color: '#666',
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: '#007AFF',
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: '600',
  },
  // Image Preview Styles
  previewOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewCloseBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 10,
  },
  previewImage: {
    width: '90%',
    height: '70%',
  },
  previewNav: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    bottom: 50,
  },
  previewNavBtn: {
    padding: 10,
  },
  previewCounter: {
    color: '#fff',
    fontSize: 16,
    marginHorizontal: 20,
  },
});

export default CategoryMasterScreen;
