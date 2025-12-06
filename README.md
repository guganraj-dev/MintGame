# CRUD Frontend

React Native 0.80.0 mobile application with Task CRUD operations.

## Setup

1. Install dependencies:
```bash
npm install
```

2. For iOS:
```bash
cd ios && pod install && cd ..
```

3. Update API URL in `app/config/constants.js` to match your backend server.

4. Run the app:
```bash
npm run android
# or
npm run ios
```

## Project Structure

- `app/` - Main application code
  - `config/` - Configuration files and constants
  - `helpers/` - Helper functions and API utilities
  - `navigation/` - Navigation setup
  - `redux/api/` - API helper functions
  - `screens/` - Screen components
    - `task/` - Task CRUD screens
  - `services/` - API service functions
  - `components/` - Reusable components


