import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    Image,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import {
    ChevronLeftIcon,
    HeartIcon,
    CalendarIcon,
    MapPinIcon,
} from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native'
import axioss from "../utils/axios/axios";

const EventPreviewScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { eventId } = route.params || {}; // Get eventId from route params

    // State for event details and loading status
    const [eventDetails, setEventDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showMap, setShowMap] = useState(false); 

    // Fetch event data on mount

    useEffect(() => {
        if (eventId) {
            fetchEventDetails();
        }
    }, [eventId]);
    
    
        const fetchEventDetails = async () => {
            try {
                const response = await axioss.get(`/event?id=${eventId}`);
                setEventDetails(response.data.profiledata);
            } catch (err) {
                console.error("Error fetching event details:", err);
                setError('Failed to load event details.');
            } finally {
                setLoading(false);
            }
        };

       


    if (loading) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#6B7BFF" />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (!eventDetails) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Event not found.</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }
    

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.headerContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>

                <View style={styles.titleContainer}>
                    <Text style={styles.titleText}>Preview</Text>
                </View>


            </View>

            <ScrollView contentContainerStyle={styles.scrollContainer}>
                {/* Event Banner */}
                <View style={{ position: 'relative' }}>
                    <Image
                        source={{ uri: eventDetails.bannerUrl }}
                        style={styles.eventBanner}
                    />
                    {/* Favorite Button */}
                    <TouchableOpacity style={styles.favoriteButton}>
                        <HeartIcon size={24} color="red" />
                    </TouchableOpacity>
                </View>

                {/* Event Details */}
                <View style={styles.detailsContainer}>
                    {/* Title */}
                    <Text style={styles.eventTitle}>{eventDetails.title}</Text>

                    {/* Date and Location */}
                    <View style={styles.infoRow}>
                        <CalendarIcon size={20} color="#6B7BFF" />
                        <Text style={styles.infoText}>{eventDetails.startDate}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <MapPinIcon size={20} color="#6B7BFF" />
                        <Text style={styles.infoText}>{eventDetails.locationType}</Text>
                    </View>

                    {/* Organizer */}
                    <View style={styles.organizerContainer}>
                        <Text style={styles.organizerTitle}>Organized by</Text>
                        <Text style={styles.organizerName}>{eventDetails.createdBy.name}</Text>
                    </View>

                    {/* Description */}
                    <View style={styles.descriptionContainer}>
                        <Text style={styles.sectionTitle}>About Event</Text>
                        <Text style={styles.descriptionText}>{eventDetails.description}</Text>
                    </View>
                </View>
                <View style={styles.sectionContainer}>
                    
                    <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 10 }}>
                        Location Details
                    </Text>
                    <Text style={{ color: '#666', marginBottom: 5 }}>
                        {eventDetails.location.name}
                    </Text>

                    {showMap && (
                        <Image
                            source={{
                                uri: `https://maps.googleapis.com/maps/api/staticmap?center=${eventDetails.location.coordinates.lat},${eventDetails.location.coordinates.lng}&zoom=13&size=600x300`,
                            }}
                            style={{ width: '100%', height: 200, borderRadius: 10, marginTop: 10 }}
                        />
                    )}

                   
                    <TouchableOpacity
                        onPress={() => setShowMap(!showMap)}
                        style={{ marginTop: 10 }}
                    >
                        <Text style={{ color: '#6B7BFF', fontWeight: 'bold' }}>
                            {showMap ? 'Hide Map' : 'Show Map'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F8F8',
    },
    sectionContainer: {
        marginBottom: 20,
        padding: 20,
        backgroundColor: '#fff',
        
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
    scrollContainer: {
        padding: 20,
    },
    eventBanner: {
        width: '100%',
        height: 250,

    },
    favoriteButton: {
        position: 'absolute',
        top: 20,
        right: 20,
        backgroundColor: '#FFF',
        borderRadius: 20,
        padding: 8,
        elevation: 3,
    },
    detailsContainer: {
        padding: 20,
        backgroundColor: '#FFF',

        marginTop: -20,
    },
    eventTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 5,
    },
    infoText: {
        fontSize: 16,
        color: '#666',
        marginLeft: 10,
    },
    organizerContainer: {
        marginTop: 20,
        padding: 10,
        backgroundColor: '#F5F5F5',
        borderRadius: 10,
    },
    organizerTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 5,
    },
    organizerName: {
        fontSize: 16,
        color: '#666',
    },
    descriptionContainer: {
        marginTop: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
    },
    descriptionText: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        fontSize: 16,
        color: 'red',
        marginBottom: 20,
    },
    backButton: {
        backgroundColor: '#6B7BFF',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
    },
    backButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default EventPreviewScreen;
