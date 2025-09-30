import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { ArrowLeftIcon, ChevronLeftIcon } from "react-native-heroicons/outline";
import { useNavigation } from "@react-navigation/native";
import { GoogleSignin, statusCodes, GoogleSigninButton } from "@react-native-google-signin/google-signin";
import auth from '@react-native-firebase/auth';
import axioss from "../utils/axios/axios";
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthScreen = () => {
  const navigation = useNavigation();
   const [fcmToken, setFcmToken] = useState('');

  // Configure Google Sign-In
  useEffect(() => {
    GoogleSignin.configure({
      webClientId: "557872179103-hpb1a7hp1ged2q3d5i3kfges30ue26ab.apps.googleusercontent.com", // Replace with your web client ID
      offlineAccess: true, // if you want to access Google API on behalf of the user
    });
   
  }, []);

 
const fetchFcmToken = async () => {
    try {
        const token = await AsyncStorage.getItem('fcmToken');
        if (token) {
            setFcmToken(token);
            console.log('FCM Token:', token);
        } else {
            console.error('No FCM Token found in AsyncStorage');
        }
    } catch (error) {
        console.error('Error fetching FCM Token:', error);
    }
};

  // Google Sign-In handler
  const handleGoogleSignIn = async () => {
    try {
      // Ensure Google Play Services are available
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  
      // Trigger the Google Sign-In process
      const googleUserData = await GoogleSignin.signIn();
      console.log("Google Sign-In Data:", googleUserData);
  
      // Extract ID token from Google Sign-In data
      const idToken = googleUserData?.data?.idToken;
      console.log(idToken);
      
  
      // Create Google credentials for Firebase
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
  
      // Authenticate with Firebase
      const firebaseUserCredential = await auth().signInWithCredential(googleCredential);
      const user = firebaseUserCredential.user;
  
      // Extract the user details
      const userData = {
        name: user.displayName,
        email: user.email,
        profileImage: user.photoURL,
      };
  
      const response = await axioss.post('/googleauth', {
        fullName: userData.name,
        email: userData.email,
        image: userData.profileImage,
        fcmtoken: idToken, // Optional, if your backend needs to verify the ID token
    });

    console.log("Backend Response:", response.data); 

    // Handle backend response
    if (response.data.status) {
      await AsyncStorage.setItem('accessToken', response.data.accessToken);
      await AsyncStorage.setItem('organizerData', JSON.stringify(response.data.isuser));

      navigation.navigate('Main'); 
    } else {
        console.log("Error from backend:", response.data.message);
    }
  
     
  
      return userData;
    } catch (error) {
      console.error('Error during Google Sign-In:', error?.message || error);
    }
  };
  
  
  

    return (
      <View style={styles.container}>
        {/* Back Button Section */}
        <View style={styles.headerContainer}>
          <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
            <ChevronLeftIcon size={24} color="#333" />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            {/* <Text style={styles.titleText}>Log in or Sign up</Text> */}
          </View>
        </View>

        {/* Header Section */}
        <View style={styles.textSection}>
          <Text style={styles.headerText}>Welcome to the App</Text>
          <Text style={styles.subHeaderText}>
            Sign up or log in to explore events happening near you.
          </Text>
        </View>

        {/* Buttons Section */}
        <View style={styles.buttonSection}>
          <TouchableOpacity
            style={[styles.button, styles.emailButton]}
            onPress={() => navigation.navigate("Auth-email")}
          >
            <Text style={styles.buttonText}>Continue with Email</Text>
          </TouchableOpacity>
          <GoogleSigninButton
            size={GoogleSigninButton.Size.Wide}
            color={GoogleSigninButton.Color.Light}
            onPress={() => handleGoogleSignIn().then(() => console.log('Signed in with Google!'))}
          />
        </View>
      </View>
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      padding: 20,
      backgroundColor: "#FFFFFF",
      justifyContent: "flex-start",
    },
    headerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#FFFFFF',
      paddingVertical: 10,
      paddingHorizontal: 15,
      borderRadius: 30,
      elevation: 2,

    },
    iconButton: {
      padding: 8,
      backgroundColor: '#FFFFFF',
      borderRadius: 50,
      elevation: 3,
    },
    titleContainer: {
      flex: 1,
      alignItems: 'center',
    },
    titleText: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#333',
    },
    textSection: {
      marginTop: 50,
      alignItems: "flex-start",
    },
    headerText: {
      fontSize: 28,
      fontWeight: "bold",
      color: "#23033F",
      marginBottom: 10,
    },
    subHeaderText: {
      fontSize: 16,
      color: "#646464",
      lineHeight: 22,
    },
    buttonSection: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    button: {
      width: "90%",
      paddingVertical: 10,
      borderRadius: 8,
      marginBottom: 15,
      justifyContent: "center",
      alignItems: "center",
    },
    emailButton: {
      backgroundColor: "#6B7BFF",
    },
    googleButton: {
      backgroundColor: "#DB4437",
    },
    buttonText: {
      fontSize: 16,
      color: "#FFFFFF",
      fontWeight: "bold",
    },
  });

  export default AuthScreen;
