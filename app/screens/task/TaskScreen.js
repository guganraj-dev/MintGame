import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  GetTask,
  DeleteTask,
} from '../../services/task.service'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ConfirmationModal } from '../../components/ConfirmationModal'
import AddTask from './AddTask'
import Toast from 'react-native-toast-message'
import { useFocusEffect } from '@react-navigation/native'
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'
import AsyncStorage from '@react-native-async-storage/async-storage'

const TaskScreen = ({ navigation }) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [page, setPage] = useState(1)
  const [footerLoading, setFooterLoading] = useState(false)
  const [totalCount, setTotalCount] = useState(0)
  const [searchText, setSearchText] = useState('')
  const [userName, setUserName] = useState('')
  const [queryParams, setQueryParams] = useState({
    page: page,
    limit: 10,
    search: '',
  })
  const isMountedRef = useRef(false)
  const [showConfirmationModal, setShowConfirmationModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [formType, setFormType] = useState('add')

  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData')
      if (userData) {
        const user = JSON.parse(userData)
        setUserName(user.name || '')
      }
    } catch (error) {
      console.error('Error loading user data:', error)
    }
  }

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'userData'])
              navigation.replace('LoginScreen')
            } catch (error) {
              console.error('Logout error:', error)
            }
          },
        },
      ],
    )
  }

  const handleRefresh = () => {
    setRefreshing(true)
    setPage(1)
    setQueryParams((prev) => ({
      ...prev,
      page: 1,
    }))
  }

  const handleSearchChange = (text) => {
    setSearchText(text)
    setPage(1)
    const timer = setTimeout(() => {
      setQueryParams((prev) => ({
        ...prev,
        search: text,
        page: 1,
      }))
    }, 500)

    return () => clearTimeout(timer)
  }

  const handleAdd = () => {
    setSelectedItem(null)
    setShowModal(true)
    setFormType('add')
  }

  const handleEdit = (item) => {
    setSelectedItem(item)
    setShowModal(true)
    setFormType('edit')
  }

  const handleDelete = (item) => {
    setSelectedItem(item)
    setShowConfirmationModal(true)
  }

  const confirmDelete = async () => {
    try {
      const res = await DeleteTask(selectedItem._id)
      Toast.show({
        text1: res?.message || 'Task deleted successfully',
        type: res?.error ? 'error' : 'success',
        visibilityTime: 2500,
      })
      if (!res?.error) {
        setPage(1)
        setQueryParams((prev) => ({
          ...prev,
          page: 1,
        }))
      }
    } catch (error) {
      console.error('Error deleting task:', error)
      Toast.show({
        text1: 'Error deleting task',
        type: 'error',
        visibilityTime: 2500,
      })
    }
    setShowConfirmationModal(false)
  }

  const cancelDelete = () => {
    setShowConfirmationModal(false)
  }

  const getData = async (isRefreshing = false, isPagination = false) => {
    try {
      if (isRefreshing) {
        setRefreshing(true)
      } else if (!isPagination) {
        if (!isMountedRef.current) {
          setLoading(true)
        }
      }
      const response = await GetTask(queryParams)
      setTotalCount(response?.totalCount || 0)
      if (isRefreshing || queryParams.page === 1) {
        setData(response?.data || [])
      } else {
        setData((prev) => [...prev, ...(response?.data || [])])
      }
    } catch (error) {
      console.error('Error fetching tasks:', error)
      Toast.show({
        text1: 'Error fetching tasks',
        type: 'error',
        visibilityTime: 2500,
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
      setFooterLoading(false)
    }
  }

  const prevPageRef = useRef(queryParams.page)
  const isFirstRender = useRef(true)
  useEffect(() => {
    const isPageChange = prevPageRef.current !== queryParams.page
    prevPageRef.current = queryParams.page
    getData(false, queryParams.page > 1 && isPageChange)
  }, [queryParams])

  useFocusEffect(
    useCallback(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false
        return
      }
      setPage(1)
      setQueryParams((prev) => ({
        ...prev,
        page: 1,
      }))
    }, []),
  )

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.taskName}</Text>
        <Text style={styles.cardSubtitle}>{item.taskShortName}</Text>
        {item.description ? (
          <Text style={styles.cardDescription}>{item.description}</Text>
        ) : null}
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => handleEdit(item)}
        >
          <MaterialIcons name='edit' size={20} color='#2196F3' />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item)}
        >
          <MaterialIcons name='delete' size={20} color='#D32F2F' />
        </TouchableOpacity>
      </View>
    </View>
  )

  const renderFooter = () => {
    if (!footerLoading) return null
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size='small' color='#2196F3' />
      </View>
    )
  }

  const loadMore = () => {
    if (!footerLoading && data.length < totalCount) {
      setFooterLoading(true)
      setPage((prev) => {
        const newPage = prev + 1
        setQueryParams((prevParams) => ({
          ...prevParams,
          page: newPage,
        }))
        return newPage
      })
    }
  }

  const renderContent = () => {
    if (loading && !refreshing) {
      return (
        <View style={styles.loader}>
          <ActivityIndicator size='large' color='#2196F3' />
        </View>
      )
    }

    if (data.length === 0 && !loading) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No tasks found</Text>
        </View>
      )
    }

    return (
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.listContent}
      />
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <ConfirmationModal
        visible={showConfirmationModal}
        title='Confirm Delete'
        message={`Are you sure you want to delete "${selectedItem?.taskName}"? This action cannot be undone.`}
        confirmText='Delete'
        type='delete'
        onCancel={cancelDelete}
        onConfirm={confirmDelete}
      />
      {showModal && (
        <AddTask
          item={selectedItem}
          visible={showModal}
          onClose={() => setShowModal(false)}
          formType={formType}
          getData={getData}
          setQueryParams={setQueryParams}
          setPage={setPage}
        />
      )}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tasks</Text>
        <View style={styles.searchContainer}>
          <MaterialIcons name='search' size={20} color='#666' style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder='Search tasks...'
            value={searchText}
            onChangeText={handleSearchChange}
          />
        </View>
      </View>
      {renderContent()}
      <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
        <MaterialIcons name='add' size={24} color='#fff' />
        <Text style={styles.addButtonText}>Create Task</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 16,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#999',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  editButton: {
    padding: 8,
  },
  deleteButton: {
    padding: 8,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  addButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#2196F3',
    borderRadius: 28,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
})

export default TaskScreen


