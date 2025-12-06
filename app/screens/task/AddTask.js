import React, { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native'
import Icon from 'react-native-vector-icons/MaterialIcons'
import {
  CreateTask,
  UpdateTask,
} from '../../services/task.service'
import Toast from 'react-native-toast-message'

const AddTask = ({
  visible,
  item,
  onClose,
  formType,
  getData,
  setQueryParams,
  setPage,
}) => {
  const [taskName, setTaskName] = useState('')
  const [taskShortName, setTaskShortName] = useState('')
  const [description, setDescription] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  React.useEffect(() => {
    if (visible) {
      if (formType === 'edit' && item) {
        setTaskName(item.taskName || '')
        setTaskShortName(item?.taskShortName || '')
        setDescription(item.description || '')
      } else if (formType === 'add') {
        setTaskName('')
        setTaskShortName('')
        setDescription('')
      }
    }
  }, [visible, formType, item])

  const handleSave = async () => {
    if (formType === 'add') {
      if (!taskName.trim()) {
        Alert.alert('Validation Error', 'Please enter a task name')
        return
      }
      if (!taskShortName.trim()) {
        Alert.alert('Validation Error', 'Please enter a task short name')
        return
      }
    }

    setIsLoading(true)
    try {
      const formData = {
        taskName: taskName,
        taskShortName: taskShortName,
        description: description,
      }
      
      let response
      if (formType === 'edit' && item) {
        response = await UpdateTask(item._id, formData)
      } else if (formType === 'add') {
        response = await CreateTask(formData)
        console.log("response", response);
      }
      
      Toast.show({
        text1: response?.message || 'Task saved successfully',
        type: response?.error ? 'error' : 'success',
        visibilityTime: 2500,
      })
      
      if (!response?.error) {
        setPage(1)
        setQueryParams((prev) => ({
          ...prev,
          page: 1,
        }))
        if (getData) {
          getData(true)
        }
        handleClose()
      }
    } catch (error) {
      console.error(
        `Error ${formType === 'edit' ? 'updating' : 'adding'} Task:`,
        error,
      )
      Toast.show({
        text1: `Error ${formType === 'edit' ? 'updating' : 'adding'} task`,
        type: 'error',
        visibilityTime: 2500,
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    onClose()
  }

  const modalTitle = formType === 'edit' ? 'Edit Task' : 'Add Task'

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType='slide'
      onRequestClose={handleClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{modalTitle}</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Icon name='close' size={24} color='#333' />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form}>
            <Text style={styles.label}>Task Name *</Text>
            <TextInput
              style={styles.input}
              value={taskName}
              onChangeText={setTaskName}
              placeholder='Enter Task name'
            />
            <Text style={styles.label}>Task Short Name *</Text>
            <TextInput
              style={styles.input}
              value={taskShortName}
              onChangeText={setTaskShortName}
              placeholder='Enter Task short name'
            />
            <Text style={styles.label}>Description</Text>
            <TextInput
              multiline
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              value={description}
              onChangeText={setDescription}
              placeholder='Enter Description'
            />

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={handleClose}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.saveButton]}
                onPress={handleSave}
                disabled={isLoading}
              >
                <Text style={styles.saveButtonText}>
                  {formType === 'edit' ? 'Update' : 'Save'}
                </Text>
                {isLoading && (
                  <ActivityIndicator
                    color='white'
                    size='small'
                    style={styles.spinner}
                  />
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    width: '100%',
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  form: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 24,
    gap: 12,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
  },
  cancelButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#2196F3',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  spinner: {
    marginLeft: 8,
  },
})

export default AddTask


