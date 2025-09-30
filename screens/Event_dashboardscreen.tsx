import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Dimensions,
    TouchableOpacity,
    Animated,
    ActivityIndicator,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import {
    ChevronLeftIcon,
    AdjustmentsHorizontalIcon,
    UserIcon,
    CalendarIcon,
    MagnifyingGlassIcon,
    PencilIcon,
    Cog6ToothIcon,
    ShareIcon,
    ArrowLeftOnRectangleIcon,
} from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native';
import axioss from "../utils/axios/axios"

const { width } = Dimensions.get('window');

const EventDashboardScreen = () => {
    const navigation = useNavigation();
    const [event, setEvent] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [isSidebarVisible, setIsSidebarVisible] = useState(false);
    const sidebarAnimation = useState(new Animated.Value(-300))[0];
    const [grossSales, setGrossSales] = useState([]);
    const [orderSummary, setOrderSummary] = useState([]);
    const [totalCheckins, setTotalCheckins] = useState(0);
    const [ticketStats, setTicketStats] = useState({
        totalAvailable: 0,
        totalSold: 0,
        totalCheckins: 0,
        checkinPercentage: 0,
    });
    const [eachticketStats, seteachTicketStats] = useState([]);
    const route = useRoute();
    const { eventId } = route.params || {};
    console.log(eventId, "podjdjd");


    useEffect(() => {
        if (eventId) {
            console.log(eventId, "pppoo");

            fetchEvents();
        }
    }, [eventId]);

    const fetchEvents = async () => {
        setIsLoading(true);
        try {
            const response = await axioss.get('/event?id=' + eventId);
            setEvent(response.data.profiledata);
            console.log(response.data.profiledata);
            const salesResponse = await axioss.get(`/gross-sales?eventId=${eventId}`);
            setGrossSales(salesResponse.data.salesData);

            // Fetch order summary data
            const orderResponse = await axioss.get(`/order-summary?eventId=${eventId}`);
            setOrderSummary(orderResponse.data.orderSummary);

            // Fetch total check-ins
            const checkinsResponse = await axioss.get(`/total-checkins?eventId=${eventId}`);
            setTotalCheckins(checkinsResponse.data.checkins);

            // Fetch ticket statistics
            const statsResponse = await axioss.get(`/ticket-stats?eventId=${eventId}`);
            setTicketStats(statsResponse.data.stats);
            seteachTicketStats(statsResponse.data.stats.tickets);
            console.log(statsResponse.data.stats);

        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setIsLoading(false);
        }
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

    const formatDate = (date) => {
        if (!date) return '';
        return new Date(date).toLocaleString('en-US', {
            weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
            hour: 'numeric', minute: '2-digit', hour12: true,
        });
    };

    if (isLoading) {
        return <ActivityIndicator size="large" color="#6B7BFF" style={styles.loader} />;
    }

    return (
        <View style={styles.container}>
            {/* Sidebar */}
            <Animated.View style={[styles.sidebar, { transform: [{ translateX: sidebarAnimation }] }]}>
                <View style={styles.sidebarContent}>
                    <View>
                        <Text style={styles.eventTitle}>{event.title}</Text>
                        <Text style={styles.eventDate}>{formatDate(event.startDate)}</Text>
                    </View>
                    <TouchableOpacity style={styles.sidebarItem} onPress={() => navigation.navigate('Event-draft', { eventId: eventId})}>
                        <PencilIcon size={20} color="#333" />
                        <Text style={styles.sidebarItemText}>Edit Event</Text>
                    </TouchableOpacity>
                    {event.locationType === 'online' && (
                        <TouchableOpacity
                            style={styles.sidebarItem} onPress={() => navigation.navigate('event-meetinglink', { eventId: eventId})}
                        >
                            <ShareIcon size={20} color="#333" />
                            <View>
                                <Text style={styles.sidebarItemText}>Event Meeting Link</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity style={styles.sidebarItem} onPress={() => navigation.navigate('Event-share', { eventId: eventId})}>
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
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>

                <View style={styles.titleContainer}>
                    <Text style={styles.eventTitle}>{event.title}</Text>
                    <Text style={styles.eventDate}>{formatDate(event.startDate)}</Text>
                </View>
                        
                <TouchableOpacity style={styles.iconButton} onPress={toggleSidebar}>
                    <AdjustmentsHorizontalIcon size={24} color="#333" />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content}>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Gross Sales</Text>
                    <Text style={styles.bigText}>${grossSales.reduce((sum, item) => sum + item.totalSales, 0)}</Text>
                    <Text style={styles.subtitle}>Sales summary</Text>
                    <View style={styles.slider}>
                        <Text style={styles.sliderText}>Hour</Text>
                        <View style={styles.sliderIndicator} />
                        <Text style={styles.sliderText}>Day</Text>
                        <View style={styles.sliderIndicator} />
                        <Text style={styles.sliderTextActive}>Month</Text>
                    </View>
                    <LineChart
                        data={{
                            labels: ['Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'],
                            datasets: [{ data: [0, 0, 0, 1, 0, 0] }],
                        }}
                        width={width - 40}
                        height={200}
                        chartConfig={{
                            backgroundColor: '#1E2923',
                            backgroundGradientFrom: '#1E2923',
                            backgroundGradientTo: '#08130D',
                            decimalPlaces: 0,
                            color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                            labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                            propsForDots: {
                                r: '4',
                                strokeWidth: '2',
                                stroke: '#ffa726',
                            },
                        }}
                        bezier
                        style={styles.chart}
                    />
                </View>
                <View style={styles.progressSection}>
                    <AnimatedCircularProgress
                        size={100}
                        width={10}
                        fill={(ticketStats.totalSold / ticketStats.totalAvailable) * 100 || 0}
                        tintColor="#6B7BFF"
                        backgroundColor="#e0e0e0"
                    >
                        {(fill) => <Text style={styles.progressText}>{Math.round(fill)}%</Text>}
                    </AnimatedCircularProgress>
                    <View style={styles.progressDetails}>
                        <Text style={styles.progressTitle}>Admission Sales / Total Available</Text>
                        <Text style={styles.progressSubtitle}>{ticketStats.totalSold} / {ticketStats.totalAvailable}</Text>
                    </View>

                </View>
                {eachticketStats.map((ticket, index) => (
                    <View key={index} style={styles.progressSection}>
                        <AnimatedCircularProgress
                            size={80}
                            width={10}
                            fill={(ticket.sold / ticket.available) * 100 || 0}
                            tintColor="#6B7BFF"
                            backgroundColor="#e0e0e0"
                        >
                            {(fill) => <Text style={styles.progressText}>{Math.round(fill)}%</Text>}
                        </AnimatedCircularProgress>
                        <View style={styles.progressDetails}>
                            <Text style={styles.progressTitle}>{ticket.name}</Text>
                            <Text style={styles.progressSubtitle}>
                                {ticket.sold} / {ticket.available} Sold
                            </Text>
                        </View>
                    </View>
                ))}

                {/* Total Check-ins Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Total Check-ins</Text>
                    <Text style={styles.bigText}>{totalCheckins}</Text>
                    <Text style={styles.subtitle}>Check-ins over time</Text>
                    <View style={styles.slider}>
                        <Text style={styles.sliderText}>Minute</Text>
                        <View style={styles.sliderIndicator} />
                        <Text style={styles.sliderTextActive}>Hour</Text>
                        <View style={styles.sliderIndicator} />
                        <Text style={styles.sliderText}>Day</Text>
                    </View>
                    <LineChart
                        data={{
                            labels: ['9 am', '10 am', '11 am', '12 pm', '1 pm', '2 pm'],
                            datasets: [{ data: [0, 0, 0, 0, 0, 0] }],
                        }}
                        width={width - 40}
                        height={200}
                        chartConfig={{
                            backgroundColor: '#1E2923',
                            backgroundGradientFrom: '#1E2923',
                            backgroundGradientTo: '#08130D',
                            decimalPlaces: 0,
                            color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                            labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                            propsForDots: {
                                r: '4',
                                strokeWidth: '2',
                                stroke: '#ffa726',
                            },
                        }}
                        bezier
                        style={styles.chart}
                    />
                </View>

                {/* Admission Check-ins Progress */}
                <View style={styles.progressSection}>
                    <AnimatedCircularProgress
                        size={100}
                        width={10}
                        fill={(totalCheckins / ticketStats.totalSold) * 100 || 0}
                        tintColor="#6B7BFF"
                        backgroundColor="#e0e0e0"
                    >
                        {(fill) => <Text style={styles.progressText}>{Math.round(fill)}%</Text>}
                    </AnimatedCircularProgress>
                    <View style={styles.progressDetails}>
                        <Text style={styles.progressTitle}>Admission Check-Ins / Total Sold</Text>
                        <Text style={styles.progressSubtitle}>{totalCheckins} / {ticketStats.totalSold}</Text>
                    </View>
                </View>

                {/* Gross Sales Section */}

            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        marginBottom: 40,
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
    eventTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
    },
    eventDate: {
        fontSize: 14,
        color: '#555555',
    },
    content: {
        padding: 20,
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000000',
    },
    bigText: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#000000',
    },
    subtitle: {
        fontSize: 14,
        color: '#777777',
    },
    slider: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 10,
    },
    sliderText: {
        color: '#AAAAAA',
        fontSize: 14,
    },
    sliderTextActive: {
        color: '#000000',
        fontSize: 14,
    },
    sliderIndicator: {
        height: 2,
        backgroundColor: '#CCCCCC',
        flex: 1,
        marginHorizontal: 5,
    },
    chart: {
        marginTop: 10,
        borderRadius: 10,
    },
    progressSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 10,
        paddingBottom: 30
    },
    progressDetails: {
        marginLeft: 20,
    },
    progressText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#4A90E2', // Blue progress text
    },
    progressTitle: {
        fontSize: 12,
        color: '#000000', // Black text
    },
    progressSubtitle: {
        fontSize: 14,
        color: '#777777', // Medium grey text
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
});

export default EventDashboardScreen;
