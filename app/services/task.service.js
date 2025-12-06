import { API_URL } from '../config'
import { deleteApi, get, postApi, putApi } from '../redux/api'

const CreateTask = (payload) => {
  console.log("payload", payload);
  return postApi(`${API_URL}/CreateTask`, payload)
}

const GetTask = (queryParams) => {
  return get(`${API_URL}/GetTask`, queryParams)
}

const UpdateTask = (id, payload) => {
  return putApi(`${API_URL}/UpdateTask/${id}`, payload)
}

const DeleteTask = (id) => {
  return deleteApi(`${API_URL}/DeleteTask/${id}`)
}

export {
  CreateTask,
  GetTask,
  UpdateTask,
  DeleteTask,
}


