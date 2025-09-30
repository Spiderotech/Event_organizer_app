import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Svg, Circle } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';

const EventCard = ({ title, date, totalTickets, soldTickets, percentage ,eventid}) => {
    const navigation = useNavigation();
    console.log(eventid,"passsing id ");

    const formatDate = (date) => {
        if (!date) return '';
        return new Date(date).toLocaleString('en-US', {
            weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
            hour: 'numeric', minute: '2-digit', hour12: true,
        });
    };


    return (
        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Dashbord', { eventId: eventid })}>
            {/* 🟠 Progress Circle */}
            <View style={styles.progressContainer}>
                <Svg height="60" width="60">
                    <Circle
                        cx="30"
                        cy="30" 
                        r="25"
                        stroke="#3c82f6"
                        strokeWidth="5"
                        fill="none"
                        strokeDasharray={`${percentage * 157 / 100}, 157`} 
                        strokeLinecap="round"
                    />
                </Svg>
                <Text style={styles.progressText}>{`${percentage}%`}</Text>
            </View>

            {/* 📄 Event Details */}
            <View style={styles.details}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.date}>{formatDate(date)}</Text>
                <Text style={styles.attendees}>{`${soldTickets} / ${totalTickets}`}</Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderRadius: 10,
        marginVertical: 10,
    },
    progressContainer: {
        width: 60,
        height: 60,
        marginRight: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },
    progressText: {
        position: 'absolute',
        fontSize: 12,
        color: '#333',
    },
    details: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    date: {
        fontSize: 14,
        color: '#666',
        marginVertical: 5,
    },
    attendees: {
        fontSize: 14,
        color: '#333',
    },
});

export default EventCard;
