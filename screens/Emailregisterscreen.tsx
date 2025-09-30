import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { EyeIcon, EyeSlashIcon, ChevronLeftIcon } from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native';
import axioss from "../utils/axios/axios";
import AsyncStorage from '@react-native-async-storage/async-storage';

const EmailRegisterScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const [email, setEmail] = useState('');
    const [confirmEmail, setConfirmEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [surname, setSurname] = useState('');
    const [password, setPassword] = useState('');
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [fcmToken, setFcmToken] = useState('');

    useEffect(() => {
        if (route.params?.email) {
            setEmail(route.params.email); // Pre-fill email field
        }
        fetchFcmToken();
    }, [route.params]);

    // Fetch FCM token from AsyncStorage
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

    const handleSignUp = async () => {
        console.log("working");
    
        // Debug the field values
        console.log("Field values:", {
            email,
            confirmEmail,
            firstName,
            surname,
            password,
        });
    
        if (
            email.trim() === '' ||
            confirmEmail.trim() === '' ||
            firstName.trim() === '' ||
            surname.trim() === '' ||
            password.trim() === ''
        ) {
            alert('Please fill in all fields.');
            return;
        }
    
        if (email !== confirmEmail) {
            alert('Emails do not match.');
            return;
        }
    
        if (password.length < 8) {
            alert('Password must be at least 8 characters.');
            return;
        }
    
        const fullname = `${firstName} ${surname}`;
        console.log("Fullname and FCM Token:", fullname, fcmToken);
    
        try {
            console.log('Sending registration request to backend...');
            const response = await axioss.post('/register', {
                email,
                fullname,
                password,
                fcmToken,
            });
    
            console.log('Response from backend:', response);
    
            if (response.status) {
                await AsyncStorage.setItem('accessToken', response.data.accessToken);
                await AsyncStorage.setItem('organizerData', JSON.stringify(response.data.isuser));
                navigation.navigate('Main');
            } else {
                alert('Registration failed. Please try again.');
            }
        } catch (error) {
            console.error('Error during registration:', error.response || error.message || error);
            alert('An error occurred. Please try again.');
        }
    };
    

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.contentContainer}>
                {/* Header */}
                <View style={styles.headerContainer}>
                    <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
                        <ChevronLeftIcon size={24} color="#333" />
                    </TouchableOpacity>
                    <View style={styles.titleContainer}>
                        <Text style={styles.titleText}>Sign Up</Text>
                    </View>
                    <View style={{ width: 24 }} />
                </View>

                {/* Email Input */}
                <View style={styles.row1}>
                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter email"
                        placeholderTextColor="#A0A0A0"
                        keyboardType="email-address"
                        value={email}
                        onChangeText={(text) => setEmail(text)}
                    />
                </View>

                {/* Confirm Email */}
                <View style={styles.row1}>
                    <Text style={styles.label}>Confirm Email*</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Confirm email"
                        placeholderTextColor="#A0A0A0"
                        keyboardType="email-address"
                        value={confirmEmail}
                        onChangeText={(text) => setConfirmEmail(text)}
                    />
                </View>

                {/* First and Surname */}
                <View style={styles.row}>
                    <View style={styles.halfInputContainer}>
                        <Text style={styles.label}>First Name*</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter first name"
                            placeholderTextColor="#A0A0A0"
                            value={firstName}
                            onChangeText={(text) => setFirstName(text)}
                        />
                    </View>
                    <View style={styles.halfInputContainer}>
                        <Text style={styles.label}>Surname*</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter surname"
                            placeholderTextColor="#A0A0A0"
                            value={surname}
                            onChangeText={(text) => setSurname(text)}
                        />
                    </View>
                </View>

                {/* Password Input */}
                <View style={styles.row1}>
                    <Text style={styles.label}>Password*</Text>
                    <View style={styles.passwordField}>
                        <TextInput
                            style={styles.input}
                            placeholder="Password must have at least 8 characters"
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
                </View>
            </ScrollView>

            {/* Sign Up Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[
                        styles.signupButton,
                        password.trim() === '' && styles.disabledButton,
                    ]}
                    onPress={handleSignUp}
                    disabled={password.trim() === ''}
                >
                    <Text
                        style={[
                            styles.signupText,
                            password.trim() === '' && styles.disabledText,
                        ]}
                    >
                        Sign Up
                    </Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF',
    },
    contentContainer: {
        paddingHorizontal: 20,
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
    label: {
        fontSize: 14,
        color: '#555',
        marginBottom: 5,
    },
    input: {
        borderBottomWidth: 1,
        borderBottomColor: '#CCC',
        fontSize: 16,
        paddingVertical: 8,
        color: '#000',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    row1: {
        
        marginTop: 20,
    },
    halfInputContainer: {
        width: '48%',
    },
    passwordField: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#CCC',
    },
    eyeIcon: {
        padding: 8,
    },
    footer: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#FFF',
    },
    signupButton: {
        backgroundColor: '#6B7BFF',
        borderRadius: 20,
        paddingVertical: 12,
        alignItems: 'center',
    },
    signupText: {
        fontSize: 16,
        color: '#FFF',
        fontWeight: 'bold',
    },
    disabledButton: {
        backgroundColor: '#E0E0E0',
    },
    disabledText: {
        color: '#A0A0A0',
    },
});

export default EmailRegisterScreen;
function alert(arg0: string) {
    throw new Error('Function not implemented.');
}

