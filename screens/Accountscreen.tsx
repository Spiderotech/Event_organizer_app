import React, { useContext, useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Image,
    ActivityIndicator,
} from 'react-native';
import {
    ChevronLeftIcon,
    ChevronRightIcon,
    BellAlertIcon,
    MapPinIcon,
    Cog6ToothIcon,
    LinkIcon,
    UsersIcon,
    TicketIcon,
    CalendarIcon,
    WrenchScrewdriverIcon,
    ArrowRightOnRectangleIcon,
} from 'react-native-heroicons/outline';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import axioss from '../utils/axios/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../AuthContext';

const AccountScreen = () => {
    const navigation = useNavigation()
    const [profile, setProfile] = useState(null); // State for profile data
    const [loading, setLoading] = useState(true); // Loading indicator
    const [error, setError] = useState(null); // Error handling state
    const [profilecount, setProfilecount] = useState(null);
    const { setIsLoggedIn, checkLoginStatus } = useContext(AuthContext);

    // Fetch user data from AsyncStorage and API
    const fetchProfileData = async () => {
        setLoading(true); // Show loader while fetching data
        try {
            // Retrieve organizer data from AsyncStorage 
            const organizerData = await AsyncStorage.getItem('organizerData');
            if (!organizerData) {
                throw new Error('Organizer data not found in storage.');
            }

            const parsedData = JSON.parse(organizerData);
            console.log('Organizer Data:', parsedData);

            // Extract user ID from the stored data
            const userId = parsedData.userId;
            console.log(userId, "Fetching Profile Data");

            // Make API call to fetch profile data
            const response = await axioss.get('/profile?id=' + userId); // Replace with your endpoint
            console.log('Profile Data:', response.data);

            setProfile(response.data.profiledata.organizer);
            setProfilecount(response.data.profiledata.liveEvents); // Assuming response.data contains the profile object
        } catch (err) {
            console.error('Error fetching profile:', err.message || err);
            setError('Failed to load profile data. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            const organizerData = await AsyncStorage.getItem('organizerData');
            if (!organizerData) {
                throw new Error('Organizer data not found in storage.');
            }

            const parsedData = JSON.parse(organizerData);
            console.log('Organizer Data:', parsedData);

            // Extract user ID from the stored data
            const userId = parsedData.userId;
            console.log(userId, "Fetching Profile Data");
            await axioss.post('/signout?id=' + userId);

            await AsyncStorage.clear();

            // Update state and navigate to Splash
            setIsLoggedIn(false);
            checkLoginStatus();
            navigation.navigate('Splash');
        } catch (error) {
            console.error('Logout failed:', error); 
        }
    };

    // Use useFocusEffect to fetch data when screen gains focus
    useFocusEffect(
        React.useCallback(() => {
            fetchProfileData();
        }, [])
    );
    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6B7BFF" />
            </View>
        );
    }


    return (
        <View style={styles.container}>
            {/* Header Section */}
            <View style={styles.headerContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()} >
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>

                <View style={styles.titleContainer}>
                    <Text style={styles.titleText}>Account</Text>
                </View>


            </View>

            {/* User Profile Section */}
            <ScrollView>
                <View style={styles.profileContainer}>
                    <Image
                        source={{ uri: profile?.profileImage || 'https://via.placeholder.com/150' }}
                        style={styles.profileImage}
                    />
                    <Text style={styles.userName}>{profile?.name || 'Guest User'}</Text>
                    <Text style={styles.userEmail}>{profile?.email || 'No email provided'}</Text>

                    <View style={styles.statsContainer}>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{profilecount}</Text>
                            <Text style={styles.statLabel}>MY Events</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{profile?.followers.length}</Text>
                            <Text style={styles.statLabel}>FOLLOWERS</Text>
                        </View>

                    </View>
                </View>

                {/* Account Options */}
                <View style={styles.optionsContainer}>
                    <MenuItem title="Account Settings" Icon={Cog6ToothIcon} bgColor="#EDEAFF" onPress={() => navigation.navigate('Profile-edit')} />
                    <MenuItem title="Device Settings" Icon={WrenchScrewdriverIcon} bgColor="#EDEDED" onPress={() => navigation.navigate('Profile-edit')} />
                    <MenuItem title="Log out" Icon={ArrowRightOnRectangleIcon} bgColor="#FFEBEB" onPress={handleLogout} />
                </View>
            </ScrollView>
        </View>
    );
};

// Menu Item Component with Icon and Background
const MenuItem = ({ title, Icon, bgColor, onPress }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} >
        <View style={styles.iconContainer(bgColor)}>
            <Icon size={24} color="#333" />
        </View>
        <Text style={styles.menuText}>{title}</Text>
        <ChevronRightIcon size={24} color="#333" />
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F8F8',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 30,
        elevation: 2,
        marginHorizontal: 10,
        marginTop: 20,
    },
    userEmail: {
        fontSize: 16,
        color: '#555',
        marginTop: 5,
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
        marginVertical: 20,
        backgroundColor: '#FFFFFF',
        borderRadius: 30,
        marginHorizontal: 10,
        elevation: 2,

    },
    profileImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginTop: 10,
    },
    userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginTop: 10,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 10,
        width: '100%',
        backgroundColor: '#6B7BFF',
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        paddingVertical: 10,
    },
    statItem: {
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFF',
    },
    statLabel: {
        fontSize: 12,
        color: '#EDEDED',
        marginTop: 5,
    },
    optionsContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        marginHorizontal: 10,
        elevation: 2,
        marginBottom: 80

    },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#EDEDED',
    },
    menuText: {
        fontSize: 16,
        color: '#333',
    },
    iconContainer: (bgColor) => ({
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: bgColor,
        alignItems: 'center',
        justifyContent: 'center',
    }),
});

export default AccountScreen;
