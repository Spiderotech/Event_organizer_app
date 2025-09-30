import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    ScrollView,
    Linking,
    Image
} from 'react-native';
import { ChevronLeftIcon, LinkIcon } from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native';
import axioss from '../utils/axios/axios';

const OnlineEventMeetingLinkScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { eventId } = route.params;
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [creatingLink, setCreatingLink] = useState(false);

    useEffect(() => {
        if (eventId) {
            console.log(eventId, "pppoo");
            fetchEventDetails();
        }
    }, [eventId]);

    const fetchEventDetails = async () => {
        try {
            const response = await axioss.get('/event?id=' + eventId);
            setEvent(response.data.profiledata);
            console.log(response.data.profiledata);
            
        } catch (error) {
            console.error('Error fetching event:', error);
        } finally {
            setLoading(false);
        }
    };

    const createMeetingLink = async () => {
        try {
            setCreatingLink(true);
            const response = await axioss.post('/create-meeting-link?id=' + eventId);
            fetchEventDetails();
        } catch (error) {
            console.error('Error creating meeting link:', error);
        } finally {
            setCreatingLink(false);
        }
    };

    if (loading) {
        return <ActivityIndicator size="large" color="#6B7BFF" style={styles.loader} />;
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.headerContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>

                <View style={styles.titleContainer}>
                    <Text style={styles.eventTitle}>Meeting Setup</Text>
                </View>

                <View style={styles.iconButton} /> {/* Spacer for alignment */}
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Event Details Card */}
                <View style={styles.eventCard}>
                    <Image source={{ uri:event.image }} style={styles.eventImage} />
                    <View style={styles.eventInfo}>
                        <Text style={styles.eventTitleText}>{event.title}</Text>
                        <Text style={styles.eventDescription}>{event.description}</Text>
                        <Text style={styles.eventDate}>
                            📅 {new Date(event.startDate).toDateString()} - {new Date(event.endDate).toDateString()}
                        </Text>
                    </View>
                </View>

                {/* Meeting Link Section */}
                <View style={styles.eventInfo}>
                    {event.meetLink ? (
                        <>
                            <Text style={styles.sectionTitle}>Your Meeting Link</Text>
                            <TouchableOpacity
                                style={styles.linkContainer}
                                onPress={() => Linking.openURL(event.meetLink)}
                            >
                                <LinkIcon size={24} color="#6B7BFF" />
                                <Text style={styles.linkText}>{event.meetLink}</Text>
                            </TouchableOpacity>
                            <Text style={styles.instructionText}>
                                Share this link with your participants to join the online event in the time of checkin.
                            </Text>
                        </>
                    ) : (
                        <>
                            <Text style={styles.sectionTitle}>No Meeting Link Created</Text>
                            <Text style={styles.instructionText}>
                                You need to create a meeting link for this online event.
                            </Text>
                            <TouchableOpacity
                                style={styles.createButton}
                                onPress={createMeetingLink}
                                disabled={creatingLink}
                            >
                                {creatingLink ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.buttonText}>Create Meeting Link</Text>
                                )}
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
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
        borderRadius: 50,
    },
    titleContainer: {
        flex: 1,
        alignItems: 'center',
    },
    eventTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
    },
    content: {
        padding: 20,
    },
    eventCard: {
        backgroundColor: '#F9F9F9',
        borderRadius: 15,
        overflow: 'hidden',
        elevation: 3,
        marginBottom: 20,
    },
    eventImage: {
        width: '100%',
        height: 100,
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
    },
    eventInfo: {
        padding: 15,
    },
    eventTitleText: {
        fontSize: 20,
        fontWeight: '600',
        color: '#000',
        marginBottom: 5,
    },
    eventDescription: {
        fontSize: 14,
        color: '#555',
        marginBottom: 10,
    },
    eventDate: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#6B7BFF',
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#000',
        marginBottom: 20,
    },
    linkContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F8F8',
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
    },
    linkText: {
        color: '#6B7BFF',
        fontSize: 16,
        marginLeft: 12,
        flexShrink: 1,
        textDecorationLine: 'underline',
    },
    instructionText: {
        color: '#666',
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 30,
    },
    createButton: {
        backgroundColor: '#6B7BFF',
        borderRadius: 12,
        padding: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default OnlineEventMeetingLinkScreen;
