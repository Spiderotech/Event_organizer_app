import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    Switch,
    ScrollView,
    ActivityIndicator
} from 'react-native';
import { ChevronLeftIcon } from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native';
import axioss from '../utils/axios/axios';

const ReceiptShareScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { orderId } = route.params || {}; // Get order ID from route

    const [orderDetails, setOrderDetails] = useState(null);
    const [sendTickets, setSendTickets] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (orderId) {
            fetchOrderDetails();
        }
    }, [orderId]);

    const fetchOrderDetails = async () => {
        try {
            setLoading(true);
            const response = await axioss.get('/order-details?id=' + orderId);
            setOrderDetails(response.data.ticketdata);
        } catch (error) {
            console.error('Error fetching order details:', error);
            alert('Failed to fetch order details.');
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async () => {
        if (!orderDetails) {
            alert('Order details not available.');
            return;
        }

        try {
            setIsSending(true);
            const payload = {
                orderId,
                sendTickets
            };
            console.log(payload);
            

            const response = await axioss.post('/send-receipt', payload);
            console.log('Response:', response.data);

            if (response.data.status) {
                alert('Receipt sent successfully!');
            } else {
                alert('Failed to send receipt.');
            }
        } catch (error) {
            console.error('Error sending receipt:', error);
            alert('Error sending receipt. Please try again.');
        } finally {
            setIsSending(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#6B7BFF" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.headerContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>
                <View style={styles.titleContainer}>
                    <Text style={styles.titleText}>Order Receipt</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.contentContainer}>
                {/* Invoice Card */}
                {orderDetails && (
                    <View style={styles.invoiceCard}>
                        <Text style={styles.invoiceTitle}>Order Invoice</Text>
                        
                        <View style={styles.invoiceRow}>
                            <Text style={styles.invoiceLabel}>Order ID:</Text>
                            <Text style={styles.invoiceValue}>{orderDetails.orderId}</Text>
                        </View>

                        <View style={styles.invoiceRow}>
                            <Text style={styles.invoiceLabel}>Total Amount:</Text>
                            <Text style={styles.invoiceValue}>$ {orderDetails.paidAmount}</Text>
                        </View>

                        <Text style={styles.sectionTitle}>Contact Information</Text>
                        <View style={styles.invoiceRow}>
                            <Text style={styles.invoiceLabel}>Name:</Text>
                            <Text style={styles.invoiceValue}>{orderDetails.contactInformation.name}</Text>
                            
                        </View>
                        <View style={styles.invoiceRow}>
                            <Text style={styles.invoiceLabel}>Email:</Text>
                            <Text style={styles.invoiceValue}>{orderDetails.contactInformation.email}</Text>
                            
                        </View>

                        <Text style={styles.sectionTitle}>Event Details</Text>
                        <View style={styles.invoiceRow}>
                            <Text style={styles.invoiceLabel}>Event:</Text>
                            <Text style={styles.invoiceValue}>{orderDetails.eventId.title}</Text>
                        </View>

                        

                        
                    </View>
                )}

                {/* Send Tickets Switch */}
                <View style={styles.switchContainer}>
                    <Text style={styles.switchLabel}>Send tickets along with receipt</Text>
                    <Switch
                        value={sendTickets}
                        onValueChange={setSendTickets}
                        thumbColor={sendTickets ? '#6B7BFF' : '#ddd'}
                        trackColor={{ false: '#ddd', true: '#FFB199' }}
                    />
                </View>
            </ScrollView>

            {/* Send Button */}
            <TouchableOpacity style={styles.sendButton} onPress={handleSend} disabled={isSending}>
                <Text style={styles.sendButtonText}>{isSending ? 'Sending...' : 'Send Receipt'}</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F8F8',
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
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
    contentContainer: {
        padding: 20,
    },
    invoiceCard: {
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 3,
        marginBottom: 20,
    },
    invoiceTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 15,
        marginBottom: 5,
        color: '#444',
    },
    invoiceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    invoiceLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#444',
    },
    invoiceValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000',
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    switchLabel: {
        fontSize: 16,
        color: '#333',
    },
    sendButton: {
        backgroundColor: '#6B7BFF',
        paddingVertical: 15,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
        marginHorizontal: 20,
        marginBottom: 20,
    },
    sendButtonText: {
        fontSize: 18,
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
});

export default ReceiptShareScreen;
function alert(arg0: string) {
    throw new Error('Function not implemented.');
}

