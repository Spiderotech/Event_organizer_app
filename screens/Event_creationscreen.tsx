import React, { useRef, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    Alert,
    Dimensions,
} from 'react-native';
import { CalendarIcon, ClockIcon } from 'react-native-heroicons/outline';
import { ChevronRightIcon } from 'react-native-heroicons/solid';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
import MapView, { Marker } from 'react-native-maps';
import { useNavigation } from '@react-navigation/native';

const GOOGLE_API_KEY = 'AIzaSyDjoIwhuWM9NeMl3p9aXunWWEFmUEpi1Hg'; // Replace with your API key
const screenWidth = Dimensions.get('window').width;

const EventCreationScreen = () => {
    const navigation = useNavigation();
    const [currentStep, setCurrentStep] = useState(0); // State to track current step
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        startDate: null,
        startTime: null,
        endDate: null,
        endTime: null,
        locationType: 'offline',
        location: { name: '', coordinates: { lat: null, lng: null } },
    });
    const [datePicker, setDatePicker] = useState(null); // State for date picker
    const [timePicker, setTimePicker] = useState(null); // State for time picker
    const [searchQuery, setSearchQuery] = useState('');
    const [places, setPlaces] = useState([]); // Google Places API results
    const mapRef = useRef(null);
    const [selectedLocation, setSelectedLocation] = useState({
        name: '',
        coordinates: { lat: null, lng: null },
    });

    // Handle form updates
    const updateFormData = (key: string, value: string) => {
        setFormData({ ...formData, [key]: value });
    };

    // Date & Time Picker handlersa
    const showPicker = (mode: string, key: string) => {
        if (mode === 'date') setDatePicker({ key });
        else setTimePicker({ key });
    };

    const onDateChange = (event: any, selectedDate: any) => {
        if (datePicker) {
            updateFormData(datePicker.key, selectedDate);
            setDatePicker(null);
        }
    };

    const onTimeChange = (event: any, selectedTime: any) => {
        if (timePicker) {
            updateFormData(timePicker.key, selectedTime);
            setTimePicker(null);
        }
    };

    // Google Places API integration (mocked for demo)
    const searchPlaces = async (query: string) => {
        if (!query) {
            setPlaces([]);
            return;
        }

        try {
            const response = await axios.get(
                `https://maps.googleapis.com/maps/api/place/autocomplete/json`,
                {
                    params: {
                        input: query,
                        key: GOOGLE_API_KEY,
                    },
                }
            );
            setPlaces(response.data.predictions);
        } catch (error) {
            console.error('Error fetching places:', error);
        }
    };

    const fetchPlaceDetails = async (placeId: any) => {
        try {
            const response = await axios.get(
                `https://maps.googleapis.com/maps/api/place/details/json`,
                {
                    params: {
                        place_id: placeId,
                        key: GOOGLE_API_KEY,
                    },
                }
            );
            const { geometry, formatted_address } = response.data.result;
            const { lat, lng } = geometry.location;

            updateFormData('location', {
                name: formatted_address,
                coordinates: { lat, lng },
            });
            setSelectedLocation({
                name: formatted_address,
                coordinates: { lat, lng },
            });

            mapRef.current?.animateToRegion({
                latitude: lat,
                longitude: lng,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
            });
        } catch (error) {
            console.error('Error fetching place details:', error);
        }
    };

    const steps = [
        // Step 1: Event Title
        () => (
            <View style={styles.stepContainer}>
                <Text style={styles.stepTitle}>Give your event a title.</Text>
                <TextInput
                    placeholder="Enter event title"
                    placeholderTextColor="#aaa"
                    style={styles.input}
                    value={formData.title}
                    onChangeText={(text) => updateFormData('title', text)}
                />
            </View>
        ),
        // Step 2: Event Description
        () => (
            <View style={styles.stepContainer}>
                <Text style={styles.stepTitle}>Describe your event.</Text>
                <TextInput
                    placeholder="Enter a brief summary of your event"
                    placeholderTextColor="#aaa"
                    style={styles.input}
                    multiline
                    value={formData.description}
                    onChangeText={(text) => updateFormData('description', text)}
                />
            </View>
        ),
        // Step 3: Event Date
        () => (
            <View style={styles.stepContainer}>
                <Text style={styles.stepTitle}>Set the date of your event.</Text>
                <Text style={styles.label}>From:</Text>
                <View style={styles.row}>
                    <TouchableOpacity
                        style={styles.dateButton}
                        onPress={() => showPicker('date', 'startDate')}
                    >
                        <CalendarIcon size={20} color="#000" />
                        <Text style={styles.dateText}>
                            {formData.startDate ? formData.startDate.toDateString() : 'Select Date'}
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.dateButton}
                        onPress={() => showPicker('time', 'startTime')}
                    >
                        <ClockIcon size={20} color="#000" />
                        <Text style={styles.dateText}>
                            {formData.startTime ? formData.startTime.toLocaleTimeString() : 'Select Time'}
                        </Text>
                    </TouchableOpacity>
                </View>
                <Text style={styles.label}>To:</Text>
                <View style={styles.row}>
                    <TouchableOpacity
                        style={styles.dateButton}
                        onPress={() => showPicker('date', 'endDate')}
                    >
                        <CalendarIcon size={20} color="#000" />
                        <Text style={styles.dateText}>
                            {formData.endDate ? formData.endDate.toDateString() : 'Select Date'}
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.dateButton}
                        onPress={() => showPicker('time', 'endTime')}
                    >
                        <ClockIcon size={20} color="#000" />
                        <Text style={styles.dateText}>
                            {formData.endTime ? formData.endTime.toLocaleTimeString() : 'Select Time'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        ),
        // Step 4: Venue Selection
        () => (
            <View style={styles.stepContainer}>
                <Text style={styles.stepTitle}>Select a venue for your event.</Text>
                <View style={styles.row}>
                    <TouchableOpacity
                        style={[
                            styles.locationButton,
                            formData.locationType === 'online' && styles.activeLocationButton,
                        ]}
                        onPress={() => updateFormData('locationType', 'online')}
                    >
                        <Text style={styles.locationText}>Online</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[
                            styles.locationButton,
                            formData.locationType === 'offline' && styles.activeLocationButton,
                        ]}
                        onPress={() => updateFormData('locationType', 'offline')}
                    >
                        <Text style={styles.locationText}>Offline</Text>
                    </TouchableOpacity>
                </View>
                {formData.locationType === 'offline' && (
                    <>
                        {/* Search Bar */}
                        <TextInput
                            placeholder="Search for a location"
                            placeholderTextColor="#aaa"
                            style={styles.input}
                            value={searchQuery}
                            onChangeText={(text) => {
                                setSearchQuery(text);
                                searchPlaces(text);
                            }}
                        />
                        {selectedLocation.name ? (
                            <Text style={styles.selectedLocationText}>
                                {selectedLocation.name}
                            </Text>
                        ) : null}

                        {/* Map and Search List */}
                        <View style={styles.mapContainer}>
                            <MapView
                                ref={mapRef}
                                style={styles.map}
                                initialRegion={{
                                    latitude: formData.location.coordinates.lat || 37.7749,
                                    longitude: formData.location.coordinates.lng || -122.4194,
                                    latitudeDelta: 0.1,
                                    longitudeDelta: 0.1,
                                }}
                            >
                                {formData.location.coordinates.lat && (
                                    <Marker
                                        coordinate={{
                                            latitude: formData.location.coordinates.lat,
                                            longitude: formData.location.coordinates.lng,
                                        }}
                                        title={formData.location.name}
                                    />
                                )}
                            </MapView>
                            {/* Search List Above Map */}
                            {places.length > 0 && (
                                <FlatList
                                    data={places}
                                    keyExtractor={(item) => item.place_id}
                                    style={styles.searchList}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity
                                            style={styles.venueItem}
                                            onPress={() => {
                                                fetchPlaceDetails(item.place_id);
                                                setSearchQuery('');
                                                setPlaces([]);
                                            }}
                                        >
                                            <Text style={styles.venueText}>{item.description}</Text>
                                        </TouchableOpacity>
                                    )}
                                />
                            )}
                        </View>
                    </>
                )}
            </View>
        ),
    ];

    const isStepValid = () => {
        switch (currentStep) {
            case 0:
                return formData.title.trim() !== '';
            case 1:
                return formData.description.trim() !== '';
            case 2:
                return formData.startDate && formData.startTime && formData.endDate && formData.endTime;
            case 3:
                return formData.locationType === 'online' || formData.location.name !== '';
            default:
                return false;
        }
    };

    const nextStep = () => {
        if (isStepValid()) {
            if (currentStep < 3) setCurrentStep(currentStep + 1);
            else navigation.navigate('Event-draft', { eventDetails: formData });
        } else {
            Alert.alert('Error', 'Please complete the current step before proceeding.');
        }
    };

    const prevStep = () => {
        if (currentStep > 0) setCurrentStep(currentStep - 1);
    };

    return (
        <View style={styles.container}>
            {steps[currentStep]()}
            {datePicker && (
                <DateTimePicker
                    value={new Date()}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                />
            )}
            {timePicker && (
                <DateTimePicker
                    value={new Date()}
                    mode="time"
                    display="default"
                    onChange={onTimeChange}
                />
            )}
            <View style={styles.navigation}>
                {currentStep > 0 && (
                    <TouchableOpacity onPress={prevStep} style={styles.prevButton}>
                        <ChevronRightIcon size={24} color="#fff" style={{ transform: [{ rotate: '180deg' }] }} />
                    </TouchableOpacity>
                )}
                 <TouchableOpacity
                    onPress={nextStep}
                    style={[styles.nextButton, { backgroundColor: isStepValid() ? '#6B7BFF' : '#aaa' }]}
                    disabled={!isStepValid()}
                >
                    <ChevronRightIcon size={24} color="#fff" />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff', padding: 30 },
    stepContainer: { flex: 1 },
    stepTitle: { fontSize: 24, fontWeight: 'bold', color: '#000', marginBottom: 20 },
    input: { backgroundColor: '#f0f0f0', color: '#000', borderRadius: 10, padding: 15, fontSize: 16 },
    dateTimeContainer: { marginTop: 20 },
    label: { fontSize: 18, fontWeight: 'bold', color: '#000', marginBottom: 10 },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    dateButton: { flex: 1, backgroundColor: '#e6e6e6', borderRadius: 10, padding: 10, marginHorizontal: 5, alignItems: 'center' },
    dateText: { color: '#000', fontSize: 14, marginTop: 5 },
    locationButton: { flex: 1, padding: 15, borderRadius: 10, marginHorizontal: 5, alignItems: 'center', borderWidth: 1 },
    activeLocationButton: { backgroundColor: '#6B7BFF', borderColor: '#6B7BFF' },
    locationText: { fontSize: 16, fontWeight: 'bold' },
    venueItem: { padding: 15, borderRadius: 10, backgroundColor: '#f0f0f0', marginBottom: 10 },
    venueText: { fontSize: 16, color: '#000', fontWeight: 'bold' },
    navigation: { flexDirection: 'row', justifyContent: 'space-between', position: 'absolute', bottom: 100, },
    prevButton: { backgroundColor: '#6B7BFF', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' },
    nextButton: { backgroundColor: '#6B7BFF', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' },
    mapContainer: { position: 'relative', flex: 1 },
    map: { width: '100%', height: 250, borderRadius: 10, marginTop: 10 },
    searchList: {
        position: 'absolute',
        top: 0,
        width: '100%',
        backgroundColor: '#fff',
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
        zIndex: 2, 
        maxHeight: 150,
    },
    selectedLocationText: {
        fontSize: 18,
        textAlign:"center",
        color: '#555', 
        marginBottom: 10,
        marginTop:10
    },
});

export default EventCreationScreen;
