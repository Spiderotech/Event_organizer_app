import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { EyeIcon, EyeSlashIcon, ChevronLeftIcon } from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from '../utils/axios/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const EmailLoginScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [loading, setLoading] = useState(false);
     const [fcmToken, setFcmToken] = useState('');
     const [loginError, setLoginError] = useState('');

    useEffect(() => {
        // Get email from navigation parameters
        if (route.params?.email) {
            setEmail(route.params.email);
        }
        fetchFcmToken();
    }, [route.params]);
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


    const togglePasswordVisibility = () => {
        setPasswordVisible(!passwordVisible);
    };

    const handleLogin = async () => {
        setLoginError(''); // Clear any previous errors

        if (password.trim() === '') {
            setLoginError('Please enter your password.');
            return;
        }

        setLoading(true);

        try {
            console.log('Sending login request...');
            const response = await axios.post('/login', { email, password, fcmToken });
            setLoading(false);

            console.log('Response data:', response.data);

            if (response.data.status) {
                await AsyncStorage.setItem('accessToken', response.data.accessToken);
                await AsyncStorage.setItem('organizerData', JSON.stringify(response.data.isuser));
                navigation.navigate('Main');
            } else {
                setLoginError(response.data.message || 'Invalid password. Please try again.');
            }
        } catch (error) {
            setLoading(false);

            if (error.response) {
                console.error('Backend response error:', error.response.data);
                setLoginError(error.response.data.message || 'Login failed. Please try again.');
            } else if (error.request) {
                console.error('No response received:', error.request);
                setLoginError('No response from server. Please check your network connection.');
            } else {
                console.error('Unexpected error during login:', error.message);
                setLoginError('An unexpected error occurred. Please try again.');
            }
        }
    };
    
    
    
    
    

   

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.headerContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>
                <View style={styles.titleContainer}>
                    <Text style={styles.titleText}>Log In </Text>
                </View>
                <View style={{ width: 24 }} />
            </View>

            {/* Profile Placeholder */}
            <View style={styles.profileContainer}>
                <View style={styles.profileIcon} />
                <Text style={styles.emailText}>{email}</Text>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.changeText}>Change</Text>
                </TouchableOpacity>
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
                <Text style={styles.label}>Password*</Text>
                <View style={styles.passwordField}>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter password"
                        placeholderTextColor="#A0A0A0"
                        secureTextEntry={!passwordVisible}
                        value={password}
                        onChangeText={(text) => setPassword(text)}
                    />
                    <TouchableOpacity onPress={togglePasswordVisibility} style={styles.eyeIcon}>
                        {passwordVisible ? (
                            <EyeSlashIcon size={20} color="#A0A0A0" />
                        ) : (
                            <EyeIcon size={20} color="#A0A0A0" />
                        )}
                    </TouchableOpacity>
                </View>
                {loginError !== '' && <Text style={styles.errorText}>{loginError}</Text>}
            </View>

            {/* Login Button */}
            <TouchableOpacity
                style={[styles.loginButton, loading && styles.disabledButton]}
                onPress={handleLogin}
                disabled={loading}
            >
                <Text style={[styles.loginText, loading && styles.disabledText]}>
                    {loading ? 'Logging in...' : 'Log In'}
                </Text>
            </TouchableOpacity>


            {/* Other Options */}

            <TouchableOpacity>
                <Text style={styles.forgotText}>I forgot my password</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF',
        paddingHorizontal: 10,
        paddingTop: 10,
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 30,
        elevation: 2,
        marginBottom: 20,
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
    profileContainer: {
        alignItems: 'center',
        marginBottom: 20,
        marginTop: 20
    },
    profileIcon: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#E0E0E0',
        marginBottom: 10,
    },
    emailText: {
        fontSize: 16,
        color: '#333',
    },
    changeText: {
        color: '#007AFF',
        marginTop: 5,
        fontSize: 14,
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        color: '#555',
        marginBottom: 5,
    },
    passwordField: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#CCC',
    },
    input: {
        flex: 1,
        fontSize: 16,
        paddingVertical: 8,
        color: '#000',
    },
    eyeIcon: {
        padding: 8,
    },
    loginButton: {
        backgroundColor: '#6B7BFF',
        borderRadius: 20,
        paddingVertical: 12,
        alignItems: 'center',
        marginTop: 20,
    },
    loginText: {
        fontSize: 16,
        color: '#FFF',
        fontWeight: 'bold',
    },
    disabledText: {
        color: '#A0A0A0',
    },
    secondaryButton: {
        marginTop: 20,
        alignItems: 'center',
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: '#CCC',
        borderRadius: 8,
    },
    secondaryText: {
        color: '#007AFF',
        fontSize: 14,
    },
    forgotText: {
        marginTop: 15,
        textAlign: 'center',
        color: '#007AFF',
        fontSize: 14,
    },
   
    disabledButton: {
        backgroundColor: '#E0E0E0',
    },
    errorText: {
        color: 'red',
        fontSize: 12,
        marginTop: 5,
    },
});

export default EmailLoginScreen;
function alert(arg0: string) {
    throw new Error('Function not implemented.');
}

