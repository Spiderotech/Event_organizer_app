import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Dimensions, Animated, ActivityIndicator } from 'react-native';
import { AdjustmentsHorizontalIcon, ChevronLeftIcon, Cog6ToothIcon, MagnifyingGlassIcon, PencilIcon, QrCodeIcon, ShareIcon } from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native'
import axioss from "../utils/axios/axios";

const { width } = Dimensions.get('window');

const EventCheckinScreen = () => {
    const navigation = useNavigation()
    const route = useRoute();
    const { eventId } = route.params || {};

    // State to manage tickets data and loading status
    const [attendees, setAttendees] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [event, setEvent] = useState({});
    const [isSidebarVisible, setIsSidebarVisible] = useState(false);
    const sidebarAnimation = useState(new Animated.Value(-300))[0];
    const toggleSidebar = () => {
        if (isSidebarVisible) {
            Animated.timing(sidebarAnimation, {
                toValue: -300,
                duration: 300,
                useNativeDriver: false,
            }).start(() => setIsSidebarVisible(false));
        } else {
            setIsSidebarVisible(true);
            Animated.timing(sidebarAnimation, {
                toValue: 0,
                duration: 300,
                useNativeDriver: false,
            }).start();
        }
    };


    useEffect(() => {
        if (eventId) {
            fetchAttendees();
        }
    }, [eventId]);

    const fetchAttendees = async () => {
        console.log("working..");

        try {
            setIsLoading(true);
            const response = await axioss.get('/organizer-orders-tickets?id=' + eventId);
            setAttendees(response.data.orderdata.tickets);
            const response1 = await axioss.get('/event?id=' + eventId);
            setEvent(response1.data.profiledata);
        } catch (err) {
            setError('Failed to fetch attendees. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCheckIn = async (ticketId) => {
        try {
            const response = await axioss.get('/tickets-checkin?id=' + ticketId);
            console.log(response.status);


            // Check if the response status is 200 and the API returns success
            if (response.status) {
                alert('Check-in successful!');
                fetchAttendees();  // Call fetchAttendees() only if check-in was successful
            } else {
                alert(response.data.message || 'Failed to check in. Please try again.');
            }
        } catch (err) {
            console.error('Check-in failed:', err);
            alert('Failed to check in. Please try again.');
        }
    };


    const formatDate = (date) => {
        if (!date) return '';
        return new Date(date).toLocaleString('en-US', {
            weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
            hour: 'numeric', minute: '2-digit', hour12: true,
        });
    };

    const sendInvitation = async (attendee) => {
        try {
            if (!event.meetLink) {
                // If no meeting link, navigate to the meeting link creation screen
                navigation.navigate('event-meetinglink', { eventId: event._id });
                return;
            }
    
            const emailPayload = {
                eventId: event._id,  // Pass event ID
                ticketId: attendee.ticketId,  // Pass ticket ID
            };
            console.log(emailPayload);
            const response = await axioss.post('/send-invitation', emailPayload);
            console.log(response);
            
    
            if (response.data.status) { // Check for response status from the backend
                alert(`Invitation sent to ${attendee.attendeeEmail}`);
                fetchAttendees(); // Call fetchAttendees() on successful email sending
            } else {
                alert(response.data.message || 'Failed to send invitation.');
            }
        } catch (error) {
            console.error('Error sending invitation:', error);
            alert('Failed to send invitation. Please try again.');
        }
    };
    
    
    const renderAttendee = ({ item }) => (
        <View style={styles.attendeeCard}>
            <View>
                <Text style={styles.attendeeName}>Name: {item.attendeeName || 'N/A'}</Text>
                <Text style={styles.eventName}>Ticket ID: </Text>
                <Text style={styles.eventName}>{item.ticketId || 'N/A'}</Text>
                <Text style={styles.eventName}>Event: {item.eventTitle}</Text>
            </View>
    
            {event.locationType === 'online' ? (
                <TouchableOpacity
                    style={[styles.inviteButton, item.ticketStatus === "Used" && styles.disabledButton]}
                    onPress={() => sendInvitation(item)}
                    disabled={item.ticketStatus === "Used"}
                >
                    <Text style={styles.inviteButtonText}>
                    {item.ticketStatus === "Used" ? "Checked In" : "Send Invitation"}
                    </Text>
                </TouchableOpacity>
            ) : (
                <TouchableOpacity
                    style={[styles.checkinButton, item.ticketStatus === "Used" && styles.disabledButton]}
                    onPress={() => handleCheckIn(item.ticketId)}
                    disabled={item.ticketStatus === "Used"}
                >
                    <Text style={styles.checkinButtonText}>
                        {item.ticketStatus === "Used" ? "Checked In" : "Check In"}
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
    

    if (isLoading) {
        return <ActivityIndicator size="large" color="#6B7BFF" style={styles.loader} />;
    }

    if (error) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity onPress={fetchAttendees} style={styles.retryButton}>
                    <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Animated.View style={[styles.sidebar, { transform: [{ translateX: sidebarAnimation }] }]}>
                <View style={styles.sidebarContent}>
                    <View>
                        <Text style={styles.eventTitle}>{event.title}</Text>
                        <Text style={styles.eventDate}>{formatDate(event.startDate)}</Text>
                    </View>
                    <TouchableOpacity style={styles.sidebarItem}>
                        <PencilIcon size={20} color="#333" />
                        <Text style={styles.sidebarItemText}>Edit Event</Text>
                    </TouchableOpacity>
                    {event.locationType === 'online' && (
                        <TouchableOpacity
                            style={styles.sidebarItem}
                            onPress={() => navigation.navigate('event-meetinglink', { eventId: eventId})}
                        >
                            <ShareIcon size={20} color="#333" />
                            <View>
                                <Text style={styles.sidebarItemText}>Event Meeting Link</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity style={styles.sidebarItem}>
                        <ShareIcon size={20} color="#333" />
                        <Text style={styles.sidebarItemText}>Share</Text>
                    </TouchableOpacity>
                    {/* <TouchableOpacity style={styles.sidebarItem}>
                        <Cog6ToothIcon size={20} color="#333" />
                        <Text style={styles.sidebarItemText}>Device Settings</Text> 
                    </TouchableOpacity> */}
                </View>
            </Animated.View>
            {/* Header */}
            <View style={styles.headerContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('Search-attendees', { eventId: eventId })} >
                    <MagnifyingGlassIcon size={24} color="#333" />
                </TouchableOpacity>

                <View style={styles.titleContainer}>
                    <Text style={styles.eventTitle}>{event.title}</Text>
                    <Text style={styles.eventDate}>{formatDate(event.startDate)}</Text>
                </View>

                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('Checkin-qr')}>
                    <QrCodeIcon size={24} color="#333" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconButton} onPress={toggleSidebar}>
                    <AdjustmentsHorizontalIcon size={24} color="#333" />
                </TouchableOpacity>
            </View>

            {/* Attendees List */}
            <FlatList
                data={attendees}
                renderItem={renderAttendee}
                keyExtractor={(item) => item.ticketId}
                contentContainerStyle={styles.listContent}
            />

            {/* QR Scan Button */}
            <TouchableOpacity style={styles.qrButton} onPress={() => navigation.navigate('Checkin-qr')}>
                <QrCodeIcon size={24} color="#FFF" />

                <Text style={styles.qrButtonText}>Scan QR</Text>
            </TouchableOpacity>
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
    eventTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
    },
    eventDate: {
        fontSize: 14,
        color: '#555555',
    },
    deviceCheckin: {
        marginTop: 10,
        fontSize: 14,
        color: '#777777',
    },
    listContent: {
        padding: 20,
    },
    attendeeCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#F9F9F9',
        padding: 15,
        marginBottom: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    attendeeName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000000',
    },
    eventName: {
        fontSize: 14,
        color: '#777777',
    },
    checkinButton: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#6B7BFF',
        paddingHorizontal: 15,
        paddingVertical: 5,
        borderRadius: 5,
    },
    checkinButtonText: {
        fontSize: 14,
        color: '#6B7BFF',
        fontWeight: 'bold',
    },
    qrButton: {
        position: 'absolute',
        bottom: 100,
        alignSelf: 'center',
        backgroundColor: '#6B7BFF',
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 50,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 5,
    },
    qrButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 5,
        color: '#FFFFFF',
    },
    sidebar: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        width: 300,
        backgroundColor: '#F8F8F8',
        zIndex: 10,
        elevation: 10,
        paddingTop: 50,
    },
    sidebarContent: {
        paddingHorizontal: 20,
    },
    sidebarItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
    },
    sidebarItemText: {
        fontSize: 16,
        color: '#333',
        marginLeft: 10,
    },
    sidebarEmail: {
        marginVertical: 20,
        fontSize: 14,
        color: '#555',
        textAlign: 'center',
    },
    loader: {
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
        marginBottom: 10,
    },
    retryButton: {
        backgroundColor: '#6B7BFF',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 5,
    },
    retryButtonText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
    disabledButton: {
        backgroundColor: '#ccc',
    },
    inviteButton: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#6B7BFF',
        paddingHorizontal: 15,
        paddingVertical: 5,
        borderRadius: 5, 
    },
    inviteButtonText: {
        fontSize: 12,
        color: '#6B7BFF',
        fontWeight: 'bold',
    },
    
});

export default EventCheckinScreen;
function alert(arg0: string) {
    throw new Error('Function not implemented.');
}

