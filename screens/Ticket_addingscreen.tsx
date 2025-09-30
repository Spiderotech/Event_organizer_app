import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    Dimensions,
    FlatList,
    Alert,
    ActivityIndicator,
} from 'react-native';
import {
    PlusIcon,
    ChevronLeftIcon,
    CheckIcon,
    TicketIcon,
} from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native';
import axioss from '../utils/axios/axios';

const { width } = Dimensions.get('window');

const TicketAddingScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const [isAddingTicket, setIsAddingTicket] = useState(false);
    const [tickets, setTickets] = useState([]);
    const [eventId, setEventId] = useState(null);
    const [loading, setLoading] = useState(false);

    // Fetch the event ID from route params
    useEffect(() => {
        if (route.params?.eventId) {
            setEventId(route.params.eventId);
            fetchTickets(route.params.eventId);
        }
    }, [route.params]);

    console.log(eventId,"ddd");
    

    // API Call to Fetch Event Tickets
    const fetchTickets = async (eventId) => {
        setLoading(true);
        try {
            const response = await axioss.get('/eventtickets?id=' + eventId,);
            setTickets(response.data.profiledata);
        } catch (error) {
            console.error('Error fetching tickets:', error.message);
            Alert.alert('Error', 'Failed to load tickets');
        } finally {
            setLoading(false);
        }
    };

    // Navigation with Event ID Check
    const navigateToTicketScreen = (screen) => {
        if (eventId) {
            navigation.navigate(screen, { eventId });
        } else {
            Alert.alert('Error', 'Event not saved. Please save the event first.');
        }
    };

    // Render each ticket card
    // Updated Ticket Card Layout
const renderTicketCard = ({ item }) => (
    <TouchableOpacity style={styles.ticketCard}
    onPress={() => {
        if (item.type === 'free') {
            navigation.navigate('Free-ticket', {eventId:eventId, ticketId: item._id });
        } else {
            navigation.navigate('Paid-ticket', {eventId:eventId, ticketId: item._id });
        }
    }}
     >
        {/* 🎟️ Ticket Icon */}
        <View style={styles.iconContainer}>
            <TicketIcon size={30} color="#6B7BFF" />
        </View>

        {/* 📄 Ticket Details */}
        <View style={styles.detailsContainer}>
            <Text style={styles.ticketName}>{item.name}</Text>
            <Text style={styles.ticketDescription}>{item.description}</Text>
            <Text style={styles.ticketQuantity}>{`${item.sold} / ${item.quantity}`}</Text>
        </View>

        {/* 💲 Price or Type */}
        <View style={styles.priceContainer}>
            <Text style={styles.ticketType}>
                {item.type === 'free' ? 'Free' : `$${item.price}`}
            </Text>
        </View>
    </TouchableOpacity>
);


    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.headerContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>

                <View style={styles.titleContainer}>
                    <Text style={styles.titleText}>Tickets</Text>
                </View>

                <TouchableOpacity style={styles.iconButton}>
                    <CheckIcon size={24} color="#333" />
                </TouchableOpacity>
            </View>

            {/* Ticket List */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#6B7BFF" />
                    <Text>Loading tickets...</Text>
                </View>
            ) : (
                <FlatList
                    data={tickets}
                    keyExtractor={(item) => item._id}
                    renderItem={renderTicketCard}
                    contentContainerStyle={styles.ticketList}
                    ListEmptyComponent={
                        <View style={styles.emptyStateContainer}>
                            <View style={styles.emptyStateIcon}>
                                <TicketIcon size={100} color="#AAA" />
                            </View>
                            <Text style={styles.emptyStateText}>
                                You don't have any tickets yet. Start adding now.
                            </Text>
                        </View>
                    }
                />
            )}

            {/* Bottom Section */}
            <View style={styles.bottomContainer}>
                {!isAddingTicket ? (
                    <TouchableOpacity
                        style={styles.floatingButton}
                        onPress={() => setIsAddingTicket(true)}
                    >
                        <PlusIcon size={30} color="#FFF" />
                    </TouchableOpacity>
                ) : (
                    <View style={styles.ticketTypeContainer}>
                        <TouchableOpacity
                            style={styles.ticketTypeButton}
                            onPress={() => navigateToTicketScreen('Free-ticket')}
                        >
                            <Text style={styles.ticketTypeText}>Free</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.ticketTypeButton}
                            onPress={() => navigateToTicketScreen('Paid-ticket')}
                        >
                            <Text style={styles.ticketTypeText}>Paid</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </SafeAreaView>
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
        justifyContent: 'space-between',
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    ticketList: {
        paddingHorizontal: 20,
        paddingTop: 10,
    },
    ticketCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: 15,
        marginVertical: 8,
        borderRadius: 10,
        elevation: 3,
    },
    
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#E0F0FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    
    detailsContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    
    ticketName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    
    ticketDescription: {
        fontSize: 14,
        color: '#777',
        marginVertical: 2,
    },
    
    ticketQuantity: {
        fontSize: 12,
        color: '#555',
    },
    
    priceContainer: {
        alignItems: 'flex-end',
    },
    
    ticketType: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#6B7BFF',
    },
    
    emptyStateContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyStateIcon: {
        marginBottom: 20,
    },
    emptyStateText: {
        fontSize: 16,
        color: '#AAA',
    },
    bottomContainer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        backgroundColor: '#F8F8F8',
        paddingVertical: 10,
        paddingHorizontal: 20,
    },
    floatingButton: {
        alignSelf: 'center',
        backgroundColor: '#6B7BFF',
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    ticketTypeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
    },
    ticketTypeButton: {
        backgroundColor: '#6B7BFF',
        flex: 1,
        marginHorizontal: 10,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
    },
    ticketTypeText: {
        fontSize: 14,
        color: '#FFF',
        fontWeight: 'bold',
    },
});

export default TicketAddingScreen;
