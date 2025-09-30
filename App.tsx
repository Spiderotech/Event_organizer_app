import React, { useEffect } from "react"
import { Text, View } from "react-native"
import Navigation from "./Navigation"
import AsyncStorage from '@react-native-async-storage/async-storage';
import { requestUserPermission } from './utils/notification/nottificationservice';
import messaging from '@react-native-firebase/messaging';
import { AuthProvider } from './AuthContext';




const App = () => {
  useEffect(() => {
    requestUserPermission(); // call the notification permision 
    const getFCMToken = async () => {
      try {
        await messaging().registerDeviceForRemoteMessages();
        let fcmToken = await AsyncStorage.getItem('fcmToken');
        console.log(fcmToken, "pppff");


        if (fcmToken) {
          console.log("Existing FCM token:", fcmToken);
        } else {
          const newToken = await messaging().getToken();
          await AsyncStorage.setItem('fcmToken', newToken);
          console.log("New FCM token saved:", newToken);
        }
      } catch (error) {
        console.error('Error generating FCM token:', error);
      }
    };

    getFCMToken();
  }, []);
  return (
    <AuthProvider>
      <Navigation />
    </AuthProvider>
  )
}

export default App
