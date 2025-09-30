import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    FlatList,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { ChevronLeftIcon } from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native'
import axioss from "../utils/axios/axios"

const SearchOrderScreen = () => {
    const navigation = useNavigation()
    const [searchQuery, setSearchQuery] = useState('');
    const [orders, setOrders] = useState([]);
    const [event, setEvent] = useState({});
    const [refundRequests, setRefundRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const route = useRoute();
    const { eventId } = route.params || {};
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

    const filteredOrders = orders.filter((order) =>
        order.contactInformation?.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderOrder = ({ item }) => (
        <TouchableOpacity
            style={styles.orderCard}
            onPress={() => navigation.navigate('Order-detail', { orderId: item._id })}
        >
            <View style={styles.orderDetails}>
                <Text style={styles.orderName}>{item.contactInformation?.name || 'Unknown Name'}</Text>
                <Text style={styles.orderNumber}>Order no. </Text>
                <Text style={styles.orderNumber}> {item.orderId}</Text>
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

            <View style={styles.headerContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>

                <TextInput
                    style={styles.searchInput}
                    placeholder="Search orders by name"
                    placeholderTextColor="#777"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />

            </View>
            {/* Search Bar */}


            {/* Order List */}
            <FlatList
                data={filteredOrders}
                renderItem={renderOrder}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No orders found</Text>
                }
            />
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
    searchContainer: {
        padding: 15,
        backgroundColor: '#F5F5F5',
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
    },
    searchInput: {
        height: 40,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 10,
        fontSize: 16,
        borderColor: '#E0E0E0',
        color: '#333333',
        marginLeft: 10,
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
    customerName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333333',
    },
    orderDetails: {
        fontSize: 14,
        color: '#777777',
        marginVertical: 2,
    },
    orderNumber: {
        fontSize: 12,
        color: '#999999',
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
    payment: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333333',
    },
    emptyText: {
        textAlign: 'center',
        fontSize: 16,
        color: '#777777',
        marginTop: 20,
    },
});

export default SearchOrderScreen;
