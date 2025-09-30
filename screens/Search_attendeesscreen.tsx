import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { ChevronLeftIcon } from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native'
import axioss from "../utils/axios/axios"

const { width } = Dimensions.get('window');

const SearchAttendeesScreen = () => {
  const navigation = useNavigation()
  const [searchQuery, setSearchQuery] = useState('');
  const route = useRoute();
  const { eventId } = route.params || {};

  // State to manage tickets data and loading status
  const [attendees, setAttendees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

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


  

  const filteredAttendees = attendees.filter((attendee) =>
    attendee.attendeeName.toLowerCase().includes(searchQuery.toLowerCase())
  );


  const renderAttendee = ({ item }) => (  
    <View style={styles.attendeeCard}>
      <View>
        <Text style={styles.attendeeName}>Name: {item.attendeeName || 'N/A'}</Text>
        <Text style={styles.eventName}>Ticket ID:</Text>
        <Text style={styles.eventName}> {item.ticketId || 'N/A'}</Text>
        <Text style={styles.eventName}>Event:{item.eventTitle}</Text>
      </View>
      <TouchableOpacity 
        style={[styles.checkinButton, item.ticketStatus === "Used" && styles.disabledButton]}
        onPress={() => handleCheckIn(item.ticketId)}
        disabled={item.ticketStatus === "Used"}
      >
        <Text style={styles.checkinButtonText}>{item.ticketStatus === "Used" ? "Checked In" : "Check In"}</Text>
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
                  <TouchableOpacity onPress={fetchAttendees} style={styles.retryButton}>
                      <Text style={styles.retryButtonText}>Retry</Text>
                  </TouchableOpacity>
              </View>
          );
      }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.headerContainer}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
          <ChevronLeftIcon size={24} color="#333" />
        </TouchableOpacity>

        <TextInput
          style={styles.searchInput}
          placeholder="Search attendees by name"
          placeholderTextColor="#777"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

      </View>

      {/* Attendees List */}
      <FlatList
        data={filteredAttendees}
        renderItem={renderAttendee}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No attendees found</Text>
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
    paddingHorizontal: 20,
    paddingTop: 10,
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
  usedTicket: {
    color: 'green',
    fontWeight: 'bold',
  },
  notUsedTicket: {
    color: 'red',
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#777777',
    marginTop: 20,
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
loader: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
},
});

export default SearchAttendeesScreen;
function alert(arg0: string) {
  throw new Error('Function not implemented.');
}

