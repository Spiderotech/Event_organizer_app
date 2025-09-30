import React, { useState } from 'react';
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
import { ChevronLeftIcon } from 'react-native-heroicons/outline';
import { useNavigation } from '@react-navigation/native';
import axioss from "../utils/axios/axios"
 
const AuthEmailScreen = () => {
    const navigation = useNavigation();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    // Email validation regex
    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const checkEmail = async () => {
        setErrorMessage(''); // Clear previous error message

        if (!email) {
            setErrorMessage('Please enter an email address.');
            return;
        }

        if (!validateEmail(email)) {
            setErrorMessage('Please enter a valid email address.');
            return;
        }

        setLoading(true);

        try {
            const response = await axioss.post('/authcheck', { email });
            setLoading(false);
            console.log(response.data.status);
        
            if (response.data.status === 'exists') {
                // Navigate to login screen if the email exists
                navigation.navigate('Auth-login', { email });
            } else if (response.data.status === 'not_exists') {
                // Navigate to register screen if the email does not exist
                navigation.navigate('Auth-register', { email });
            } else {
                console.error('Unexpected status:', response.data.status);
                setErrorMessage('Unexpected response from the server. Please try again.');
            }
        } catch (error) {
            setLoading(false);
            console.error('Email check error:', error);
            setErrorMessage('Failed to check email. Please try again.');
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
                        <Text style={styles.titleText}>Log in or Sign up</Text>
                    </View>
                    <View style={{ width: 24 }} />
                </View>

                {/* Email Input */}
                <Text style={styles.label}>Email</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter email address"
                    placeholderTextColor="#A0A0A0"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={(text) => setEmail(text)}
                />
                {errorMessage ? (
                    <Text style={styles.errorText}>{errorMessage}</Text>
                ) : null}

                {/* Instructional Text */}
                <View style={styles.infoContainer}>
                    <Text style={styles.infoText}>
                        Sign in with the same email address you used to get your tickets.
                    </Text>
                </View>
            </ScrollView>

            {/* Fixed "Next" Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.nextButton, loading && { backgroundColor: '#AAA' }]}
                    onPress={checkEmail}
                    disabled={loading}
                >
                    <Text style={styles.nextText}>{loading ? 'Checking...' : 'Next'}</Text>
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
        flexGrow: 1,
        paddingHorizontal: 15,
        paddingTop: 20,
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingVertical: 10,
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
        marginBottom: 10,
    },
    input: {
        borderBottomWidth: 1,
        borderBottomColor: '#CCC',
        fontSize: 16,
        paddingVertical: 10,
        color: '#000',
        marginBottom: 5,
    },
    errorText: {
        color: '#FF0000',
        fontSize: 12,
        marginTop: 5,
        marginBottom: 15,
    },
    infoContainer: {
        marginTop: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    infoText: {
        fontSize: 14,
        color: '#888',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFF',
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: '#EEE',
    },
    nextButton: {
        backgroundColor: '#6B7BFF',
        borderRadius: 20,
        paddingVertical: 15,
        alignItems: 'center',
    },
    nextText: {
        fontSize: 16,
        color: '#FFF',
        fontWeight: 'bold',
    },
});

export default AuthEmailScreen;
