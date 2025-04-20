import Constants from 'expo-constants'

const env =  {
  apiUrl: Constants.expoConfig?.extra?.API_URL
}

export default {
  ...env,
}