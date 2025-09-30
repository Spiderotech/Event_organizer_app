import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Dimensions, Animated, ActivityIndicator } from 'react-native';
import { ChevronLeftIcon, AdjustmentsHorizontalIcon, Cog6ToothIcon, PencilIcon, ShareIcon, EnvelopeIcon, BanknotesIcon } from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native'
import axioss from "../utils/axios/axios"

const { width } = Dimensions.get('window');

const EventOrderDetailScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { orderId } = route.params || {};

    const [orderDetails, setOrderDetails] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSidebarVisible, setIsSidebarVisible] = useState(false);
    const sidebarAnimation = useState(new Animated.Value(-300))[0];


    useEffect(() => {
        if (orderId) {
            fetchOrderDetails();
        }
    }, [orderId]);

    const fetchOrderDetails = async () => {
        try {
            setIsLoading(true);
            const response = await axioss.get('/order-details?id=' + orderId);
            setOrderDetails(response.data.ticketdata);
        } catch (err) {
            setError('Failed to fetch order details. Please try again.');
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
                fetchOrderDetails();  // Call fetchAttendees() only if check-in was successful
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

    const renderAttendee = ({ item }) => (
        <View style={styles.attendeeCard}>
            <View>
                <Text style={styles.attendeeName}>Name: {item.name || 'N/A'}</Text>
                <Text style={styles.eventName}>Ticket ID:</Text>
                <Text style={styles.eventName}> {item._id || 'N/A'}</Text>
                <Text style={styles.eventName}>Event: {orderDetails.eventId.title}</Text>
            </View>
            <TouchableOpacity
                style={[styles.checkinButton, item.isUsed  && styles.disabledButton]}
                onPress={() => handleCheckIn(item.ticketId)}
                disabled={item.isUsed }
            >
                <Text style={styles.checkinButtonText}>{item.isUsed  ? "Checked In" : "Check In"}</Text>
            </TouchableOpacity>
        </View>
    );


    if (isLoading) {
        return <ActivityIndicator size="large" color="#6B7BFF" style={styles.loader} />;
    }

    if (error) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity onPress={fetchOrderDetails} style={styles.retryButton}>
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
                        <Text style={styles.eventTitle}>{orderDetails.eventId.title}</Text>
                        <Text style={styles.eventDate}>{formatDate(orderDetails.eventId.startDate)}</Text>
                    </View>
                    <TouchableOpacity style={styles.sidebarItem} onPress={() => navigation.navigate('Event-ticketshare', { orderId: orderId })}>
                        <EnvelopeIcon size={20} color="#333" />
                        <Text style={styles.sidebarItemText}>Receipt</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.sidebarItem}>
                        <BanknotesIcon size={20} color="#333" />
                        <Text style={styles.sidebarItemText}>Refund</Text>
                    </TouchableOpacity>

                </View>
            </Animated.View>
            {/* Fixed Header */}
            <View style={styles.headerContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>

                <View style={styles.titleContainer}>
                    <Text style={styles.titleText}>Order details</Text>
                </View>

                <TouchableOpacity style={styles.iconButton} onPress={toggleSidebar}>
                    <AdjustmentsHorizontalIcon size={24} color="#333" />
                </TouchableOpacity>


            </View>

            {/* Scrollable Content */}
            <FlatList
                data={orderDetails.tickets}
                renderItem={renderAttendee}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={
                    <View>
                        {/* Order Details */}
                        <View style={styles.orderDetails}>
                            <Text style={styles.orderName}>{orderDetails.contactInformation.name}</Text>
                            <Text style={styles.orderEmail}>{orderDetails.contactInformation.email}</Text>
                            <View style={styles.orderInfoRow}>
                                <View>
                                    <Text style={styles.infoTitle}>Event</Text>
                                    <Text style={styles.infoValue}>{orderDetails.eventId.title}</Text>
                                </View>
                                <View>
                                    <Text style={styles.infoTitle}>Sale</Text>
                                    <Text style={styles.infoValue}>{orderDetails.eventId.locationType}</Text>
                                </View>
                            </View>
                            <View style={styles.orderInfoRow}>
                                <View>
                                    <Text style={styles.infoTitle}>Order number</Text>
                                    <Text style={styles.infoValue}>{orderDetails.orderId}</Text>
                                </View>
                                <View>
                                    <Text style={styles.infoTitle}>Payment</Text>
                                    <Text style={styles.infoValue}>{orderDetails.paymentMethod}</Text>
                                </View>
                            </View>
                            <View style={styles.orderInfoRow1}>
                                <View>
                                    <Text style={styles.infoTitle}>Date</Text>
                                    <Text style={styles.infoValue}>
                                        {new Date(orderDetails.createdAt).toLocaleString("en-US", {
                                            weekday: "short",
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                            hour: "numeric",
                                            minute: "2-digit",
                                            hour12: true,
                                        })}
                                    </Text>
                                </View>
                            </View>
                            <View>
                                <Text style={styles.infoTitle}>Delivery method</Text>
                                <Text style={styles.infoValue}>
                                    eTicket: Fulfilled {orderDetails.tickets.length} of {orderDetails.eventId.tickets.length}
                                </Text>
                            </View>
                        </View>

                        {/* Tickets */}
                        <View style={styles.ticketSection}>
                            <Text style={styles.ticketTitle}>Tickets</Text>
                            {Object.entries(
                                orderDetails.tickets.reduce((acc, ticket) => {
                                    // Group tickets by name and count their occurrences
                                    acc[ticket.name] = (acc[ticket.name] || 0) + 1;
                                    return acc;
                                }, {})
                            ).map(([ticketName, count], index) => (
                                <View key={index} style={styles.ticketRow}>
                                    <Text style={styles.ticketInfo}>
                                        {count} x {ticketName}
                                    </Text>
                                    <Text style={styles.ticketInfo}>${orderDetails.tickets.find(t => t.name === ticketName)?.price || 0.0}</Text>
                                </View>
                            ))}
                            <View style={styles.ticketRow}>
                                <Text style={styles.ticketInfo}>Total Paid</Text>
                                <Text style={styles.ticketInfo}>${orderDetails.paidAmount.toFixed(2)}</Text>
                            </View>
                        </View>


                        {/* Attendees Header */}
                        <Text style={styles.attendeesHeader}>Attendees</Text>
                    </View>

                }
                contentContainerStyle={styles.listContent}
            />

            {/* Add Note Button */}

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
    orderDetails: {
        padding: 20,
    },
    orderName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
    },
    orderEmail: {
        fontSize: 14,
        color: '#555555',
        marginBottom: 20,
    },
    orderInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    orderInfoRow1: {
        marginTop: 10,
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    infoTitle: {
        fontSize: 14,
        color: '#777777',
    },
    infoValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000000',
    },
    ticketSection: {
        backgroundColor: '#F9F9F9',
        padding: 20,
        marginVertical: 20,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    ticketTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 10,
    },
    ticketRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    ticketInfo: {
        fontSize: 14,
        color: '#000000',
    },
    attendeesHeader: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
        paddingHorizontal: 20,
        marginTop: 20,
        marginBottom: 10,
    },
    listContent: {
        paddingHorizontal: 20,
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
    addNoteButton: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: '#FF5722',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 50,
        elevation: 5,
    },
    addNoteButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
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
    eventTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
    },
    eventDate: {
        fontSize: 14,
        color: '#555555',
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
});

export default EventOrderDetailScreen;
function alert(arg0: any) {
    throw new Error('Function not implemented.');
}

