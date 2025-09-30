import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Animated,
} from 'react-native';
import {
  AdjustmentsHorizontalIcon,
  ChevronLeftIcon,
  UserIcon,
  CalendarIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  Cog6ToothIcon,
  ShareIcon,
  ArrowLeftOnRectangleIcon,
} from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const EventSellScreen = () => {
  const navigation = useNavigation();
  const [isSidebarVisible, setIsSidebarVisible] = useState(false);
  const sidebarAnimation = useState(new Animated.Value(-300))[0];
  const route = useRoute();
  const { eventId } = route.params || {};

  const ticketData = [
    {
      id: '1',
      name: 'Web Meetup',
      status: 'Not on sale',
      price: 'Free',
    },
    {
      id: '2',
      name: 'Paid Tickets',
      status: 'Maximum of 10 per order',
      price: '$2.50',
    },
  ];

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

  const renderTicket = ({ item }) => (
    <View style={styles.ticketRow}>
      <TouchableOpacity style={styles.addButton}>
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>
      <View style={styles.ticketDetails}>
        <Text style={styles.ticketName}>{item.name}</Text>
        <Text style={styles.ticketStatus}>{item.status}</Text>
      </View>
      <Text style={styles.ticketPrice}>{item.price}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Sidebar */}
      <Animated.View style={[styles.sidebar, { transform: [{ translateX: sidebarAnimation }] }]}>
                <View style={styles.sidebarContent}>
                    <View>
                        <Text style={styles.eventTitle}>Testing Online Event</Text>
                        <Text style={styles.eventDate}>Sat, 18 Jan, 2025, 7:00 am</Text>
                    </View>
                    <TouchableOpacity style={styles.sidebarItem}>
                        <PencilIcon size={20} color="#333" />
                        <Text style={styles.sidebarItemText}>Edit Event</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.sidebarItem}>
                        <Cog6ToothIcon size={20} color="#333" />
                        <Text style={styles.sidebarItemText}>Event Settings</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.sidebarItem}>
                        <ShareIcon size={20} color="#333" />
                        <Text style={styles.sidebarItemText}>Share</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.sidebarItem}>
                        <Cog6ToothIcon size={20} color="#333" />
                        <Text style={styles.sidebarItemText}>Device Settings</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>

      {/* Header */}
      <View style={styles.headerContainer}>
        <TouchableOpacity style={styles.iconButton}>
          <ChevronLeftIcon size={24} color="#333" />
        </TouchableOpacity>

        <View style={styles.titleContainer}>
          <Text style={styles.eventTitle}>Testing Online Event</Text>
          <Text style={styles.eventDate}>Sat, 18 Jan, 2025, 7:00 am</Text>
        </View>

        <TouchableOpacity style={styles.iconButton} onPress={toggleSidebar}>
          <AdjustmentsHorizontalIcon size={24} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.amountContainer}>
          <Text style={styles.amountText}>$0</Text>
          <Text style={styles.taxesText}>Taxes & Fees</Text>
        </View>
        <TouchableOpacity>
          <Text style={styles.moreActions}>More actions</Text>
        </TouchableOpacity>
        <FlatList
          data={ticketData}
          renderItem={renderTicket}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
        />
      </View>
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
  eventTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  eventDate: {
    fontSize: 14,
    color: '#555555',
  },
  content: {
    flex: 1,
    padding: 20,
    backgroundColor: '#FFFFFF',
    marginTop: 20,
  },
  amountContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  amountText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#333333',
  },
  taxesText: {
    fontSize: 14,
    color: '#777777',
  },
  moreActions: {
    fontSize: 14,
    color: '#6B7BFF',
    textAlign: 'center',
    marginBottom: 20,
  },
  listContent: {
    paddingBottom: 20,
  },
  ticketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9F9F9',
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  addButton: {
    backgroundColor: '#6B7BFF',
    padding: 8,
    borderRadius: 5,
  },
  addButtonText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  ticketDetails: {
    flex: 1,
    marginHorizontal: 10,
  },
  ticketName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  ticketStatus: {
    fontSize: 12,
    color: '#777777',
  },
  ticketPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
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

export default EventSellScreen;
