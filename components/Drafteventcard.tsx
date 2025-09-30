import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { PencilIcon } from 'react-native-heroicons/outline';
import { useNavigation } from '@react-navigation/native'

const DraftEventCard = ({ title, date,Id }) => {
    const navigation = useNavigation()
    const formatDate = (date) => {
      if (!date) return '';
    
      const options = {
        weekday: 'short',  // Wed
        day: '2-digit',    // 29
        month: 'short',    // Jan
        year: 'numeric',   // 2025
        hour: 'numeric',   // 10
        minute: '2-digit', // 00
        hour12: true,      // AM/PM format
      };
    
      return new Date(date).toLocaleString('en-US', options);
    };
  return (
    <TouchableOpacity style={styles.card}  onPress={() => navigation.navigate('Event-draft', { eventId: Id })}>
      {/* Edit Icon */}
      <TouchableOpacity style={styles.editIconContainer}>
        <PencilIcon size={24} color="#6B7BFF" />
      </TouchableOpacity>

      {/* Event Details */}
      <View style={styles.details}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.date}>{formatDate(date)}</Text>
       
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 10,
    marginVertical: 10,
  },
  editIconContainer: {
    marginRight: 15,
    backgroundColor: '#E0F0FF',
    padding: 10,
    borderRadius: 50,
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
    color: '#555',
    marginVertical: 5,
  },
  capacity: {
    fontSize: 14,
    color: '#777',
  },
  price: {
    fontSize: 14,
    color: '#777',
  },
});

export default DraftEventCard;
