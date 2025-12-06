import { API_URL } from '../../config'
import { fetchApi } from '../../helpers/api'

export async function postApi(url, params) {
  const response = await fetchApi({
    method: 'POST',
    url,
    data: params,
  })
  return response.data
}

export async function get(url, params = {}, headers={}) {
  let urlParams = jsonToUrlParams(params)
  if (urlParams?.length > 1) {
    url = url + `?${urlParams}`
  }
  console.log("Full API URL:", url);
  const response = await fetchApi({
    method: 'GET',
    url: url,
    headers: headers,
  })
  return response.data
}

export async function putApi(url, params = {}) {
  const response = await fetchApi({
    method: 'PUT',
    url: url,
    data: params,
  })
  return response.data
}

export async function deleteApi(url, params = {}) {
  const response = await fetchApi({
    method: 'DELETE',
    url: url,
    data: params,
  })
  return response.data
}

export function jsonToUrlParams(json) {
  return Object.keys(json)
    .map((key) => {
      if (json[key])
        return encodeURIComponent(key) + '=' + encodeURIComponent(json[key])
    })
    .join('&')
}


