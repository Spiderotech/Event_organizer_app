import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    Image,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { ChevronLeftIcon } from 'react-native-heroicons/outline';
import axioss from '../utils/axios/axios'; // Ensure this is the correct path
import AsyncStorage from '@react-native-async-storage/async-storage';
import Axios from  "../utils/service/axios"
import { useNavigation } from '@react-navigation/native';

const EditProfileScreen = () => {
    const navigation = useNavigation()
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [profileImage, setProfileImage] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [about, setAbout] = useState('');
    

    // Fetch profile data
    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                // Get user ID from AsyncStorage
                const userData = await AsyncStorage.getItem('organizerData');
                const parsedData = JSON.parse(userData);
                const userId = parsedData.userId;

                // Fetch user profile data
                const response = await axioss.get('/profile?id=' + userId);
                const profile = response.data.profiledata.organizer;

                setName(profile.name);
                setEmail(profile.email);
                setAbout(profile.about || ''); 
                setProfileImage(profile.profileImage || 'https://via.placeholder.com/150');
            } catch (error) {
                console.error('Error fetching profile:', error.message || error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfileData();
    }, []);

    // Function to pick an image from the gallery
    const pickImage = () => {
        launchImageLibrary(
            { mediaType: 'photo', maxWidth: 300, maxHeight: 300, quality: 1 },
            (response) => {
                if (response.didCancel) {
                    console.log('User cancelled image picker');
                } else if (response.errorMessage) {
                    console.log('ImagePicker Error: ', response.errorMessage);
                } else {
                    const uri = response.assets[0].uri;
                    setProfileImage(uri);
                }
            }
        );
    };

    // Save updated profile
    const saveProfile = async () => {
        setSaving(true);
        try {
            // Get user ID from AsyncStorage
            const userData = await AsyncStorage.getItem('organizerData');
            const parsedData = JSON.parse(userData);
            const userId = parsedData.userId;
    
            let uploadedImageUrl = profileImage;
    
            // Check if the profile image has been changed
            if (profileImage && !profileImage.startsWith('http')) {
                console.log('Requesting S3 presigned URL...');
    
                // Step 1: Get presigned URL from the backend
                const imageResponse = await Axios.get('/s3service');
                const uploadUrl = imageResponse.data.response;
    
                console.log('Uploading image to S3...',uploadUrl);
                
                // Step 2: Upload image to S3
                const imageUploadResponse = await fetch(uploadUrl, {
                    method: 'PUT',
                    body: {
                        uri: profileImage,
                        type: 'image/jpeg', // Adjust the type based on the selected image
                        name: 'profile.jpg',
                    },
                    headers: {
                        'Content-Type': 'image/jpeg',
                    },
                });
    
                if (!imageUploadResponse.ok) {
                    throw new Error('Image upload to S3 failed.');
                }
    
                // Extract the public URL of the uploaded image
                uploadedImageUrl = uploadUrl.split('?')[0];
                console.log('Image uploaded successfully:', uploadedImageUrl);
            }
    
            // Step 3: Make API call to save updated profile
            const response = await axioss.post('/profile?id=' + userId, {
                name,
                about,
                profileImage: uploadedImageUrl,
            });
    
            if (response.status === 200) {
                navigation.goBack()
            } else {
                alert('Failed to update profile. Please try again.');
            }
        } catch (error) {
            console.error('Error updating profile:', error.message || error);
            alert('An error occurred. Please try again.');
        } finally {
            setSaving(false);
        }
    };
    

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6B7BFF" />
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            {/* Header */}
            <View style={styles.headerContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>
                <View style={styles.titleContainer}>
                    <Text style={styles.titleText}>Edit Profile</Text>
                </View>
                <View style={{ width: 24 }} /> {/* Placeholder for alignment */}
            </View>

            {/* Profile Image Section */}
            <View style={styles.profileContainer}>
                <TouchableOpacity onPress={pickImage}>
                    <Image source={{ uri: profileImage }} style={styles.profileImage} />
                    <Text style={styles.changePhotoText}>Change Photo</Text>
                </TouchableOpacity>
            </View>

            {/* Edit Name Section */}
            <View style={styles.inputContainer}>
                <Text style={styles.label}>Name</Text>
                <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Enter your name"
                />
            </View>
            <View style={styles.inputContainer}>
                <Text style={styles.label}>About</Text>
                <TextInput
                    style={styles.textArea}
                    value={about}
                    onChangeText={setAbout}
                    placeholder="Tell us something about yourself"
                    multiline
                    numberOfLines={4}
                />
            </View>

            {/* Email Display */}
            <View style={styles.inputContainer}>
                <Text style={styles.label}>Email</Text>
                <Text style={styles.emailText}>{email}</Text>
            </View>

            {/* Save Button */}
            <View style={styles.saveButtonContainer}>
                <TouchableOpacity
                    style={[styles.saveButton, saving && styles.disabledButton]}
                    onPress={saveProfile}
                    disabled={saving}
                >
                    <Text style={[styles.saveButtonText, saving && styles.disabledText]}>
                        {saving ? 'Saving...' : 'Save Changes'}
                    </Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F8F8',
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 30,
        elevation: 2,
        marginHorizontal: 10,
        marginTop: 20,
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
        marginTop: 30,
    },
    profileImage: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 2,
        borderColor: '#6B7BFF',
    },
    changePhotoText: {
        marginTop: 10,
        color: '#6B7BFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    inputContainer: {
        marginTop: 20,
        marginHorizontal: 20,
    },
    label: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
    input: {
        borderWidth: 1,
        borderColor: '#DDD',
        borderRadius: 10,
        padding: 10,
        fontSize: 16,
        backgroundColor: '#FFFFFF',
    },
    emailText: {
        fontSize: 16,
        color: '#333',
        backgroundColor: '#F1F1F1',
        padding: 10,
        borderRadius: 10,
    },
    saveButtonContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        marginBottom: 30,
    },
    saveButton: {
        marginHorizontal: 20,
        backgroundColor: '#6B7BFF',
        paddingVertical: 15,
        borderRadius: 30,
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    disabledButton: {
        backgroundColor: '#DDD',
    },
    disabledText: {
        color: '#AAA',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    textArea: {
        borderWidth: 1,
        borderColor: '#DDD',
        borderRadius: 10,
        padding: 10,
        fontSize: 16,
        backgroundColor: '#FFFFFF',
        textAlignVertical: 'top', // Ensures text starts at the top in Android
    },
});

export default EditProfileScreen;
