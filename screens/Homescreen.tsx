import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    Alert,
    TextInput,
} from 'react-native';
import { MagnifyingGlassIcon, XMarkIcon } from 'react-native-heroicons/outline';
import EventCard from '../components/Eventcard';
import DraftEventCard from '../components/Drafteventcard';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axioss from "../utils/axios/axios";

const Homescreen = () => {
    const navigation = useNavigation();
    const [selectedTab, setSelectedTab] = useState('Live');
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isSearchVisible, setIsSearchVisible] = useState(false);  // 🔍 Search Input Visibility
    const [searchQuery, setSearchQuery] = useState('');             // 🔍 Search Query

    // Fetch Events from API
    const fetchEvents = async () => {
        setLoading(true);
        try {
            const userData = await AsyncStorage.getItem('organizerData');
            const parsedData = JSON.parse(userData);
            const userId = parsedData.userId;
            const response = await axioss.get(`/organizerevents?userId=${userId}`);
            setEvents(response.data.profiledata);
        } catch (err) {
            console.error('Error fetching events:', err);
            setError('Failed to load events.');
            Alert.alert('Error', 'Unable to fetch events. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchEvents();
        }, [])
    );

    // 🔎 Filter events based on tab and search query
    const filteredEvents = events.filter(event => {
        const isTabMatch = event.status === selectedTab.toLowerCase();
        const isSearchMatch = event.title.toLowerCase().includes(searchQuery.toLowerCase());
        return isTabMatch && isSearchMatch;
    });

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            {/* 🔝 Header Section */}
            <View style={styles.header}>
                <Image
                    source={{
                        uri: 'https://cdn.shopify.com/s/files/1/0558/6413/1764/files/Blue_Logo_Design_1_1024x1024.png?v=1677204650',
                    }}
                    style={{ width: 80, height: 60, resizeMode: 'contain' }}
                />
                <TouchableOpacity
                    style={styles.filterButtonBox}
                    onPress={() => setIsSearchVisible(!isSearchVisible)} // Toggle Search Input
                >
                    {isSearchVisible ? (
                        <XMarkIcon size={20} color="#6B7BFF" />
                    ) : (
                        <MagnifyingGlassIcon size={20} color="#6B7BFF" />
                    )}
                    <Text style={styles.filterText}>
                        {isSearchVisible ? 'Close' : 'Search'}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* 🔎 Search Input */}
            

            {/* 🏷️ Tabs */}
            <View style={styles.tabs}>
                {['Live', 'Past', 'Draft'].map(tab => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tabButton, selectedTab === tab && styles.activeTab]}
                        onPress={() => setSelectedTab(tab)}
                    >
                        <Text style={[styles.tabText, selectedTab === tab && styles.activeTabText]}>
                            {tab}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
            {isSearchVisible && (
                <TextInput
                    style={styles.searchInput}
                    placeholder={`Search ${selectedTab} Events`}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            )}

            {/* 🔄 Loading State */}
            {loading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color="#6B7BFF" />
                    <Text>Loading events...</Text>
                </View>
            ) : (
                // 📝 Event Cards with Search Results
                <FlatList
                    contentContainerStyle={styles.flatListContent}
                    data={filteredEvents}
                    keyExtractor={item => item._id}
                    ListEmptyComponent={() => (
                        <Text style={{ textAlign: 'center', marginTop: 20 }}>No events found.</Text>
                    )}
                    renderItem={({ item }) => {
                        const totalTickets = item.tickets.reduce((acc, ticket) => acc + ticket.quantity, 0);
                        const soldTickets = item.tickets.reduce((acc, ticket) => acc + ticket.sold, 0);
                        const soldPercentage = totalTickets > 0 ? Math.round((soldTickets / totalTickets) * 100) : 0;

                        return selectedTab === 'Draft' ? (
                            <DraftEventCard
                                title={item.title}
                                date={item.startDate}
                                Id={item._id}
                            />
                        ) : (
                            <EventCard
                                title={item.title}
                                date={item.startDate}
                                totalTickets={totalTickets}
                                soldTickets={soldTickets}
                                percentage={soldPercentage}
                                eventid={item._id}
                                
                            />
                        );
                    }}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: '#fff',
    },
    filterButtonBox: {
        backgroundColor: '#E0F0FF',
        flexDirection: 'row',
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 20,
    },
    filterText: {
        color: '#6B7BFF',
        fontWeight: 'bold',
    },
    searchInput: {
        marginHorizontal: 16,
        marginTop: 10,
        padding: 10,
        borderWidth: 1,
        borderColor: '#6B7BFF',
        borderRadius: 20,
        backgroundColor: '#fff',
    },
    tabs: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginVertical: 10,
    },
    tabButton: {
        paddingVertical: 8,
        paddingHorizontal: 40,
        borderWidth: 1,
        borderColor: '#6B7BFF',
        borderRadius: 20,
    },
    activeTab: {
        backgroundColor: '#6B7BFF',
    },
    tabText: {
        color: '#6B7BFF',
        fontWeight: 'bold',
    },
    activeTabText: {
        color: '#fff',
    },
    flatListContent: {
        flexGrow: 1,
        padding: 16,
        paddingBottom:30,
    },
});

export default Homescreen;
