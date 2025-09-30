import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Dimensions, Animated, ActivityIndicator } from 'react-native';
import { MagnifyingGlassIcon, QrCodeIcon, AdjustmentsHorizontalIcon, Cog6ToothIcon, PencilIcon, ShareIcon } from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native'
import axioss from "../utils/axios/axios"


const { width } = Dimensions.get('window');

const EventOrderScreen = () => {
    const navigation = useNavigation()
    const [activeTab, setActiveTab] = useState('Orders');
    const [orders, setOrders] = useState([]);
    const [event, setEvent] = useState({});
    const [refundRequests, setRefundRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const route = useRoute();
    const { eventId } = route.params || {};
    console.log("Event ID in EventOrderScreen:", eventId);


    useEffect(() => {
        if (eventId) {
            console.log(eventId, "pppoo");

            fetchOrders();
        }
    }, [eventId]);

    const fetchOrders = async () => {
        setIsLoading(true);
        try {
            const response = await axioss.get('/organizer-orders?id=' + eventId);
            setOrders(response.data.orderdata);
            console.log(response.data.orderdata);
            const response1 = await axioss.get('/event?id=' + eventId);
            setEvent(response1.data.profiledata);
            // Assuming the API returns `orders` in the response
            setRefundRequests(response.data.refundRequests || []); // Optional field
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setIsLoading(false);
        }
    };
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

    const formatDate = (date) => {
        if (!date) return '';
        return new Date(date).toLocaleString('en-US', {
            weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
            hour: 'numeric', minute: '2-digit', hour12: true,
        });
    };

    const renderOrder = ({ item }) => (
        <TouchableOpacity
            style={styles.orderCard}
            onPress={() => navigation.navigate('Order-detail', { orderId: item._id })}
        >
            <View style={styles.orderDetails}>
                <Text style={styles.orderName}>{item.contactInformation?.name || 'Unknown Name'}</Text>
                <Text style={styles.orderNumber}>Order no. {item.orderId}</Text>
            </View>
            <View style={styles.orderInfo}>
                <Text style={styles.orderDays}>
                    {new Date(item.createdAt).toLocaleDateString('en-US', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                    })}
                </Text>
                <Text style={styles.orderPrice}>
                    {item.isPaid ? `$${item.paidAmount.toFixed(2)}` : item.paymentMethod}
                </Text>
            </View>
        </TouchableOpacity>
    );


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
                            onPress={() => navigation.navigate('event-meetinglink')}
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
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('Search-order', { eventId: eventId })} >
                    <MagnifyingGlassIcon size={24} color="#333" />
                </TouchableOpacity>


                <View style={styles.titleContainer}>
                    <Text style={styles.eventTitle}>{event.title}</Text>
                    <Text style={styles.eventDate}>{formatDate(event.startDate)}</Text>
                </View>
                <TouchableOpacity style={styles.iconButton} onPress={toggleSidebar}>
                    <AdjustmentsHorizontalIcon size={24} color="#333" />
                </TouchableOpacity>


            </View>

            {/* Tabs */}
            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'Orders' && styles.activeTab]}
                    onPress={() => setActiveTab('Orders')}
                >
                    <Text style={[styles.tabText, activeTab === 'Orders' && styles.activeTabText]}>Orders</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'Refund Requests' && styles.activeTab]}
                    onPress={() => setActiveTab('Refund Requests')}
                >
                    <Text style={[styles.tabText, activeTab === 'Refund Requests' && styles.activeTabText]}>Refund Requests</Text>
                </TouchableOpacity>
            </View>

            {/* List */}
            {isLoading ? (
                <ActivityIndicator size="large" color="#6B7BFF" style={{ marginTop: 20 }} />
            ) : (
                <FlatList
                    data={activeTab === 'Orders' ? orders : refundRequests}
                    renderItem={renderOrder}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                />
            )}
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
    tabContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
        marginTop: 10,
    },
    tab: {
        paddingVertical: 10,
    },
    activeTab: {
        borderBottomWidth: 2,
        borderBottomColor: '#6B7BFF',
    },
    tabText: {
        fontSize: 16,
        color: '#777777',
    },
    activeTabText: {
        color: '#6B7BFF',
        fontWeight: 'bold',
    },
    listContent: {
        padding: 20,
    },
    orderCard: {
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
    orderDetails: {
        flex: 1,
    },
    orderName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000000',
    },
    orderEmail: {
        fontSize: 14,
        color: '#555555',
    },
    orderNumber: {
        fontSize: 12,
        color: '#777777',
    },
    orderInfo: {
        alignItems: 'flex-end',
    },
    orderDays: {
        fontSize: 14,
        color: '#000000',
    },
    orderPrice: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#6B7BFF',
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
});

export default EventOrderScreen;
