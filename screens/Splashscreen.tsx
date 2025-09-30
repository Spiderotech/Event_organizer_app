import React from 'react';
import { SafeAreaView, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native'


const Splashscreen = () => {
    const navigation = useNavigation()
    setTimeout(() => {

        navigation.navigate('Auth')
    
    
      }, 6000);
   
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.text}>Event Organizer</Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
    backgroundColor: '#6B7BFF', // Background color
  },
  text: {
    color: '#FFFFFF', // White text color
    textAlign: 'center',
    fontWeight: '800', // Extrabold
    fontSize: 20, // Font size 20px
  },
});

export default Splashscreen;
