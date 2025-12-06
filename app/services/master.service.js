
import { Platform } from 'react-native';
import { fetchApi } from '../helpers/api';
import { API_URL, BASE_URL } from '../config/constants';

// Helper to get full image URL
export const getImageUrl = (imagePath) => {
  console.log('Getting image URL for path:', imagePath);

  if (!imagePath) {
    console.log('Returning:', null);
    return null;
  }

  if (typeof imagePath === 'string' && imagePath.startsWith('http')) {
    console.log('Returning existing URL:', imagePath);
    return imagePath;
  }

  const fullUrl = `${BASE_URL}/uploads/${imagePath}`;
  console.log('Returning full URL:', fullUrl);
  return fullUrl;
};

// ====================== CATEGORY API ======================
export const getCategories = async () => {
  try {

    const response = await fetchApi({
      method: 'GET',
      url: `${API_URL}/master/category`,
    });
    console.log('Category response:', response);
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error fetching categories' };
  }
};

export const createCategory = async (data, images = []) => {
  try {
    // Test without images first - send as JSON
    if (images.length === 0) {
      console.log('Sending without images (JSON)');
      const response = await fetchApi({
        method: 'POST',
        url: `${API_URL}/master/category`,
        data: {
          name: data.name,
          description: data.description || '',
          color: data.color || '',
          levelId: data.levelId || undefined,
        },
      });

      if (response.data.error) {
        throw response.data;
      }
      return response.data;
    }
    
    // With images - use FormData
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description || '');
    if (data.color) {
      formData.append('color', data.color);
    }
    
    // Append images (max 2)
    images.slice(0, 2).forEach((image, index) => {
      if (image.uri) {
        // Fix URI for Android - ensure proper format
        const uri = Platform.OS === 'android' 
          ? image.uri 
          : image.uri.replace('file://', '');
        
        formData.append('images', {
          uri: uri,
          type: image.type || 'image/jpeg',
          name: image.fileName || `image_${index}.jpg`,
        });
      }
    });

    console.log('Sending FormData to:', `${API_URL}/master/category`);
    
    const response = await fetchApi({
      method: 'POST',
      url: `${API_URL}/master/category`,
      data: formData,
      timeout: 30000, // 30 second timeout
    });

    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error creating category' };
  }
};

export const updateCategory = async (id, data, images = [], existingImages = []) => {
  try {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description || '');
    if (data.color) {
      formData.append('color', data.color);
    }
    
    // Send existing images to keep
    formData.append('existingImages', JSON.stringify(existingImages));
    
    // Append new images (max 2 total including existing)
    const remainingSlots = 2 - existingImages.length;
    images.slice(0, remainingSlots).forEach((image, index) => {
      if (image.uri) {
        // Fix URI for Android - ensure proper format
        const uri = Platform.OS === 'android' 
          ? image.uri 
          : image.uri.replace('file://', '');
        
        formData.append('images', {
          uri: uri,
          type: image.type || 'image/jpeg',
          name: image.fileName || `image_${index}.jpg`,
        });
      }
    });

    const response = await fetchApi({
      method: 'PUT',
      url: `${API_URL}/master/category/${id}`,
      data: formData,
      timeout: 30000,
    });
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error updating category' };
  }
};

export const deleteCategory = async (id) => {
  try {
    const response = await fetchApi({
      method: 'DELETE',
      url: `${API_URL}/master/category/${id}`,
    });
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error deleting category' };
  }
};

// ====================== DEPARTMENT API ======================
export const getDepartments = async () => {
  try {
    const response = await fetchApi({
      method: 'GET',
      url: `${API_URL}/master/department`,
    });
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error fetching departments' };
  }
};

export const createDepartment = async (data) => {
  try {
    const response = await fetchApi({
      method: 'POST',
      url: `${API_URL}/master/department`,
      data,
    });
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error creating department' };
  }
};

export const updateDepartment = async (id, data) => {
  try {
    const response = await fetchApi({
      method: 'PUT',
      url: `${API_URL}/master/department/${id}`,
      data,
    });
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error updating department' };
  }
};

export const deleteDepartment = async (id) => {
  try {
    const response = await fetchApi({
      method: 'DELETE',
      url: `${API_URL}/master/department/${id}`,
    });
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error deleting department' };
  }
};

// ====================== PRIORITY API ======================
export const getPriorities = async () => {
  try {
    const response = await fetchApi({
      method: 'GET',
      url: `${API_URL}/master/priority`,
    });
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error fetching priorities' };
  }
};

export const createPriority = async (data) => {
  try {
    const response = await fetchApi({
      method: 'POST',
      url: `${API_URL}/master/priority`,
      data,
    });
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error creating priority' };
  }
};

export const updatePriority = async (id, data) => {
  try {
    const response = await fetchApi({
      method: 'PUT',
      url: `${API_URL}/master/priority/${id}`,
      data,
    });
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error updating priority' };
  }
};

export const deletePriority = async (id) => {
  try {
    const response = await fetchApi({
      method: 'DELETE',
      url: `${API_URL}/master/priority/${id}`,
    });
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error deleting priority' };
  }
};

// ====================== STATUS API ======================
export const getStatuses = async () => {
  try {
    console.log('Fetching levels (statuses) from:', `${API_URL}/master/status`);
    const response = await fetchApi({
      method: 'GET',
      url: `${API_URL}/master/status`,
    });
    console.log('Levels (statuses) response:', response);
    if (response.data.error) {
      console.error('Error in levels response:', response.data);
      throw response.data;
    }
    return response.data;
  } catch (error) {
    console.error('Error fetching levels (statuses):', error);
    throw error.message ? error : { message: 'Error fetching statuses' };
  }
};

export const createStatus = async (data) => {
  try {
    const response = await fetchApi({
      method: 'POST',
      url: `${API_URL}/master/status`,
      data,
    });
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error creating status' };
  }
};

export const updateStatus = async (id, data) => {
  try {
    const response = await fetchApi({
      method: 'PUT',
      url: `${API_URL}/master/status/${id}`,
      data,
    });
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error updating status' };
  }
};

export const deleteStatus = async (id) => {
  try {
    const response = await fetchApi({
      method: 'DELETE',
      url: `${API_URL}/master/status/${id}`,
    });
    if (response.data.error) {
      throw response.data;
    }
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error deleting status' };
  }
};


// Get categories filtered by levelId (status)
export const getCategoriesByLevel = async (levelId) => {
  try {
    const response = await fetchApi({
      method: 'GET',
      url: `${API_URL}/master/category?levelId=${levelId}`,
    });
    if (response.data.error) throw response.data;
    return response.data;
  } catch (error) {
    throw error.message ? error : { message: 'Error fetching categories by level' };
  }
};
