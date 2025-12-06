import AsyncStorage from '@react-native-async-storage/async-storage'
import axios from 'axios'

export async function authHeaders() {
  const token = await getAuthToken()
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'x-access-token': token,
  }
}

export async function unAuthHeaders() {
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  }
}

export async function getAuthToken() {
  try {
    const value = await AsyncStorage.getItem('accessToken')
    if (value !== null) {
      return value
    }
    return ''
  } catch (e) {
    return ''
  }
}

export async function fetchApi(options) {
  let defaultHeaders = options.allowUnAuth
    ? await unAuthHeaders()
    : await authHeaders()

  // 🔥 FORM DATA — USE NATIVE XHR (NOT AXIOS)
  if (options.data instanceof FormData) {
    console.log("=== FORM DATA DETECTED — USING XHR ===")
    console.log("URL:", options.url)

    return new Promise((resolve, reject) => {
      let xhr = new XMLHttpRequest()

      xhr.open(options.method || "POST", options.url)

      xhr.setRequestHeader("Accept", "application/json")

      // ❌ DO NOT SET Content-Type manually → RN will do it correctly
      // xhr.setRequestHeader("Content-Type", "multipart/form-data")  // NO!!

      xhr.onload = () => {
        console.log("=== XHR RESPONSE ===", xhr.status)
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve({ data: JSON.parse(xhr.response) })
          } catch (e) {
            resolve({ data: { message: xhr.response } })
          }
        } else {
          resolve({ data: { message: "Upload failed", error: true } })
        }
      }

      xhr.onerror = () => {
        console.log("=== XHR NETWORK ERROR ===")
        resolve({ data: { message: "Network error", error: true } })
      }

      xhr.send(options.data)
    })
  }

  // 🔥 NORMAL REQUESTS → AXIOS
  options.headers = {
    ...defaultHeaders,
    ...(options.headers || {}),
  }

  return axios(options)
    .then(r => r)
    .catch(e => {
      console.log("=== AXIOS ERROR ===", e.message)
      return { data: { message: "Network error", error: true } }
    })
}





