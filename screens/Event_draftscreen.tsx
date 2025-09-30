import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    Modal,
    TouchableWithoutFeedback,
    Image,
    ScrollView,
    TextInput,
    Alert,
    Platform,
    FlatList,
} from 'react-native';
import {
    ChevronLeftIcon,
    EyeIcon,
    CheckIcon,
    ArrowUpTrayIcon,
    CalendarIcon,
    MapPinIcon,
    TagIcon,
    TicketIcon,
    LockClosedIcon,
    DocumentTextIcon,
    CameraIcon,
} from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { launchImageLibrary } from 'react-native-image-picker';
import axios from 'axios';
import Axios from "../utils/service/axios"
import AsyncStorage from '@react-native-async-storage/async-storage';
import axioss from "../utils/axios/axios"
import { ActivityIndicator } from 'react-native';


const { width } = Dimensions.get('window');

const EventDraftScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isVenueModalVisible, setIsVenueModalVisible] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [modalType, setModalType] = useState('');
    const [selectedOption, setSelectedOption] = useState('');
    const [eventDetails, setEventDetails] = useState({});
    const [eventType, setEventType] = useState('');
    const [eventCategory, setEventCategory] = useState('');
    const [refundPolicy, setRefundPolicy] = useState('');
    const [privacy, setPrivacy] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [venueType, setVenueType] = useState('');
    const [venue, setVenue] = useState({
        name: '',
        coordinates: { lat: null, lng: null }
    });

    const [venueSearch, setVenueSearch] = useState('');
    const [venueResults, setVenueResults] = useState([]);
    const [isDirty, setIsDirty] = useState(false);
    const [showPicker, setShowPicker] = useState(false);
    const [pickerMode, setPickerMode] = useState('date');
    const [pickerTarget, setPickerTarget] = useState('');
    const GOOGLE_MAPS_API_KEY = 'AIzaSyDjoIwhuWM9NeMl3p9aXunWWEFmUEpi1Hg';
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [eventId, seteventId] = useState('');
    const [Tickets, setTickets] = useState([{}]);

    const searchVenue = async (query) => {
        try {
            const response = await axios.get(
                `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${query}&key=${GOOGLE_MAPS_API_KEY}`
            );
            setVenueResults(response.data.predictions);
        } catch (error) {
            console.error('Error fetching venue data:', error);
        }
    };

    const handleVenueSelect = async (place) => {
        try {
            // Fetch detailed place information using place_id
            const response = await axios.get(
                `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&key=${GOOGLE_MAPS_API_KEY}`
            );

            const locationData = response.data.result.geometry.location;

            // Set venue with name and coordinates
            setVenue({
                name: place.description,
                coordinates: {
                    lat: locationData.lat,
                    lng: locationData.lng,
                },
            });

            setIsVenueModalVisible(false);
            setIsDirty(true);
        } catch (error) {
            console.error('Error fetching venue details:', error);
            Alert.alert('Error', 'Failed to fetch venue coordinates.');
        }
    };


    useEffect(() => {
        if (selectedOption) {
            switch (modalType) {
                case 'venueType':
                    setVenueType(selectedOption.toLowerCase());
                    setIsDirty(true);
                    if (selectedOption.toLowerCase() === 'offline') {
                        setIsVenueModalVisible(true);
                    } else {
                        setVenue('');
                    }
                    break;
                default:
                    break;
            }
        }
    }, [selectedOption]);

    const renderVenueModal = () => (
        <Modal
            transparent
            visible={isVenueModalVisible}
            animationType="slide"
            onRequestClose={() => setIsVenueModalVisible(false)}
        >
            <View style={styles.modalOverlay1}>
                <View style={styles.modalContainer1}>
                    <Text style={styles.modalHeading1}>Search Venue</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search for a place..."
                        value={venueSearch}
                        onChangeText={(text) => {
                            setVenueSearch(text);
                            searchVenue(text);
                        }}
                    />
                    <FlatList
                        data={venueResults}
                        keyExtractor={(item) => item.place_id}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.modalOption1}
                                onPress={() => handleVenueSelect(item)}
                            >
                                <Text style={styles.modalOptionText1}>{item.description}</Text>
                            </TouchableOpacity>
                        )}
                    />
                </View>
            </View>
        </Modal>
    );


    useEffect(() => {
        const fetchEventDetailsById = async (id) => {
            setLoading(true);  // Show loading indicator
            try {
                console.log(`Fetching event with ID: ${id}`);
                const response = await axioss.get('/event?id=' + id);  // API call to fetch event by ID
    
                if (response.data) {
                    console.log('Fetched Event Data:', response.data);
                    populateEventData(response.data.profiledata);  // Populate form with fetched data
                }
            } catch (error) {
                console.error('Error fetching event details:', error);
                Alert.alert('Error', 'Failed to fetch event details.');
            } finally {
                setLoading(false);  // Hide loading indicator
            }
        };
    
        const populateEventData = (data) => {
            setEventDetails(data);
            setTitle(data.title || '');
            setDescription(data.description || '');
            setStartDate(data.startDate || '');
            setEndDate(data.endDate || '');
            setVenueType(data.locationType || '');
            setEventType(data.eventType || '');
            setEventCategory(data.eventCategory || '');
            setRefundPolicy(data.refundPolicy || '');
            setPrivacy(data.privacy || '');
            setSelectedImage(data.image || null);
            seteventId(data._id || '');
            setTickets(data.tickets || [{}])

    
            const location = data.location;
    
            if (data.locationType === 'offline') {
                setVenue({
                    name: location?.name || '',
                    coordinates: location?.coordinates || { lat: null, lng: null },
                });
            } else {
                setVenue({ name: 'Online', coordinates: null });
            }
        };
    
        if (route.params?.eventDetails) {
            console.log('Using eventDetails from route params...');
            populateEventData(route.params.eventDetails);  // Use provided event details
        } else if (route.params?.eventId) {
            console.log('Fetching event data using eventId...');
            fetchEventDetailsById(route.params.eventId);  // Fetch event data from API
        }
    }, [route.params]);
    


    useEffect(() => {
        if (selectedOption) {
            switch (modalType) {
                case 'eventType':
                    setEventType(selectedOption);
                    setIsDirty(true);
                    break;
                case 'eventCategory':
                    setEventCategory(selectedOption);
                    setIsDirty(true);
                    break;
                case 'refundPolicy':
                    setRefundPolicy(selectedOption);
                    setIsDirty(true);
                    break;
                case 'privacy':
                    setPrivacy(selectedOption);
                    setIsDirty(true);
                    break;
                case 'venueType':
                    setVenueType(selectedOption.toLowerCase());
                    setIsDirty(true);
                    if (selectedOption.toLowerCase() === 'offline') {
                        // Prompt user to enter venue name
                        Alert.prompt(
                            'Enter Venue Name',
                            'Please enter the venue name:',
                            (text) => {
                                setVenue(text);
                                setIsDirty(true);
                            }
                        );
                    } else {
                        setVenue('');
                    }
                    break;
                default:
                    break;
            }
        }
    }, [selectedOption]);

    useEffect(() => {
        const unsubscribe = navigation.addListener('beforeRemove', (e) => {
            if (!isDirty) {
                return;
            }

            e.preventDefault();

            Alert.alert(
                'Discard changes?',
                'You have unsaved changes. Are you sure you want to discard them and leave the screen?',
                [
                    { text: 'Cancel', style: 'cancel', onPress: () => { } },
                    {
                        text: 'Discard',
                        style: 'destructive',
                        onPress: () => navigation.dispatch(e.data.action),
                    },
                    {
                        text: 'Save',
                        onPress: () => {
                            saveEventDetails();

                        },
                    },
                ]
            );
        });

        return unsubscribe;
    }, [navigation, isDirty]);

    const validateForm = () => {
        let valid = true;
        let newErrors = {};

        if (!title.trim()) {
            newErrors.title = 'Event title is required.';
            valid = false;
        }
        if (!description.trim()) {
            newErrors.description = 'Event description is required.';
            valid = false;
        }
        if (!startDate) {
            newErrors.startDate = 'Start date is required.';
            valid = false;
        }
        if (!endDate) {
            newErrors.endDate = 'End date is required.';
            valid = false;
        }
        if (new Date(startDate) >= new Date(endDate)) {
            newErrors.endDate = 'End date must be after start date.';
            valid = false;
        }
        if (!venueType) {
            newErrors.venueType = 'Venue type is required.';
            valid = false;
        }
        if (venueType === 'offline' && (!venue.name || !venue.name.trim())) {
            newErrors.venue = 'Venue is required for offline events.';
            valid = false;
        }

        if (!eventType) {
            newErrors.eventType = 'Event type is required.';
            valid = false;
        }
        if (!eventCategory) {
            newErrors.eventCategory = 'Event category is required.';
            valid = false;
        }
        if (!refundPolicy) {
            newErrors.refundPolicy = 'Refund policy is required.';
            valid = false;
        }
        if (!privacy) {
            newErrors.privacy = 'Privacy setting is required.';
            valid = false;
        }

        setErrors(newErrors);
        return valid;
    };


    const uploadImageToS3 = async (selectedImage) => {
        if (!selectedImage || selectedImage.startsWith('http')) {
            return selectedImage; // If the image is already uploaded, return the URL
        }

        try {
            console.log('Requesting S3 presigned URL...');

            // Step 1: Get the presigned URL from the backend
            const response = await Axios.get('/s3service');
            const uploadUrl = response.data.response;

            console.log('Uploading image to S3:', uploadUrl);

            // Step 2: Upload the image to S3
            const imageData = {
                uri: selectedImage,
                type: 'image/jpeg',  // Adjust based on actual image type
                name: `event_${Date.now()}.jpg`,
            };

            const uploadResponse = await fetch(uploadUrl, {
                method: 'PUT',
                body: imageData,
                headers: {
                    'Content-Type': 'image/jpeg',
                },
            });

            if (!uploadResponse.ok) {
                throw new Error('Failed to upload image to S3.');
            }

            // Step 3: Extract the public URL of the uploaded image
            const uploadedImageUrl = uploadUrl.split('?')[0];
            console.log('Image uploaded successfully:', uploadedImageUrl);

            return uploadedImageUrl;
        } catch (error) {
            console.error('Image upload error:', error.message);
            Alert.alert('Error', 'Failed to upload image. Please try again.');
            return null;
        }
    };




    const saveEventDetails = async () => {
        console.log("Saving event...");
    
        setLoading(true); // Show Loader
    
        // Step 1: Validate the form
        console.log("Validating form...");
        if (!validateForm()) {
            console.log("Form validation failed.");
            setLoading(false);
            return;
        }
        console.log("Form validated successfully.");
    
        // Step 2: Upload the image to S3 if a new image is selected
        let imageUrl = eventDetails?.image || null;
        if (selectedImage && selectedImage !== eventDetails?.image) {
            console.log("Uploading image...");
            imageUrl = await uploadImageToS3(selectedImage);
            if (!imageUrl) {
                console.log("Image upload failed.");
                setLoading(false);
                return;
            }
            console.log("Image uploaded successfully:", imageUrl);
        }
    
        // Step 3: Prepare location data
        let locationData = {};
        if (venueType === 'online') {
            locationData = { type: 'online', name: 'Online', coordinates: null };
        } else if (venueType === 'offline' && venue) {
            locationData = { type: 'offline', name: venue.name, coordinates: venue.coordinates };
        }
    
        // Step 4: Get User ID
        const userData = await AsyncStorage.getItem('organizerData');
        const parsedData = JSON.parse(userData);
        const userId = parsedData?.userId;
    
        // Step 5: Prepare event data
        const updatedEventDetails = {
            ...eventDetails,
            title,
            description,
            startDate,
            endDate,
            locationType: venueType,
            location: locationData,
            eventType,
            eventCategory,
            refundPolicy,
            privacy,
            image: imageUrl,
            userId,
        };
    
        console.log("Prepared event data:", updatedEventDetails);
    
        // Step 6: Check if editing an event or creating a new one
        try {
            console.log("Sending data to backend...");
            if (eventId) {
                // **If `eventId` exists, update the event**
                await axioss.put('/update-eventevent?id=' + eventId, updatedEventDetails);
                Alert.alert('Success', 'Event updated successfully');
            } else {
                // **If no `eventId`, create a new event**
                await axioss.post('/save-event', updatedEventDetails);
                Alert.alert('Success', 'Event created successfully');
            }
    
            setIsDirty(false); // Reset dirty state
            navigation.navigate('Main'); // Navigate after success
        } catch (error) {
            console.error('Failed to save event:', error.response?.data || error.message);
            Alert.alert('Error', error.response?.data?.message || 'Failed to save event');
        } finally {
            setLoading(false); // Hide Loader
        }
    };
    





    useEffect(() => {
        (async () => {
            if (Platform.OS !== 'web') {
                const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
                if (status !== 'granted') {
                    alert('Sorry, we need camera roll permissions to make this work!');
                }
            }
        })();
    }, []);

    const pickImage = () => {
        const options = {
            mediaType: 'photo',
            quality: 1,
        };

        launchImageLibrary(options, (response) => {
            if (response.didCancel) {
                console.log('Image picker cancelled');
            } else if (response.errorMessage) {
                console.error('Image picker error:', response.errorMessage);
            } else {
                const selectedUri = response.assets[0]?.uri;
                if (selectedUri) {
                    setSelectedImage(selectedUri);
                    setIsDirty(true);
                }
            }
        });
    };



    const showDateTimePicker = (mode, target) => {
        setPickerMode(mode);
        setPickerTarget(target);
        setShowPicker(true);
    };

    const handleDateChange = (event, selectedDate) => {
        if (Platform.OS === 'android') {
            if (event?.type === 'dismissed') {
                setShowPicker(false);
                return;
            }
        }

        if (selectedDate) {
            const isoDate = selectedDate.toISOString();

            switch (pickerTarget) {
                case 'startDate':
                    setStartDate(isoDate);
                    break;
                case 'startTime':
                    setStartDate((prev) => {
                        const newDate = new Date(prev);
                        newDate.setHours(selectedDate.getHours());
                        newDate.setMinutes(selectedDate.getMinutes());
                        return newDate.toISOString();
                    });
                    break;
                case 'endDate':
                    setEndDate(isoDate);
                    break;
                case 'endTime':
                    setEndDate((prev) => {
                        const newDate = new Date(prev);
                        newDate.setHours(selectedDate.getHours());
                        newDate.setMinutes(selectedDate.getMinutes());
                        return newDate.toISOString();
                    });
                    break;
            }
            setIsDirty(true);
        }

        setShowPicker(false);
    };


    const handleSaveAndNavigateHome = async () => {
        try {
            await saveEventDetails();  // Save the event
        } catch (error) {
            console.error('Error saving event:', error);
            Alert.alert('Error', 'Failed to save the event. Please try again.');
        }
    };

    const handlePublishEvent = async () => {
        // Check if eventId exists
        if (!route.params?.eventId) {
            Alert.alert("Error", "Event ID not found. Please save the event before publishing.");
            await saveEventDetails(); 
            return;
        }
    
        // Validate all fields
        if (!validateForm()) {
            Alert.alert("Error", "Please fill all the required fields correctly.");
            return;
        }
    
        // Check if tickets exist
        if (!Tickets || Tickets.length === 0 || Tickets.every(ticket => !ticket.name)) {
            Alert.alert("Error", "Please add at least one ticket before publishing the event.");
            return;
        }
    
        setLoading(true); // Show loading indicator
    
        try {
            // Publish the event by updating its status
            const response = await axioss.post('/publish-event', {
                eventId: route.params.eventId,  // Send event ID
                    
            });
    
            Alert.alert("Success", "Event published successfully!");
            setIsDirty(false);
            navigation.navigate('Main'); // Navigate back to the main screen
        } catch (error) {
            console.error("Failed to publish event:", error.response?.data || error.message);
            Alert.alert("Error", "Failed to publish event. Please try again.");
        } finally {
            setLoading(false); // Hide loading indicator
        }
    };
    
    
    





    const formatDate = (date) => {
        if (!date) return 'Not set';
        return new Date(date).toLocaleDateString();
    };

    const formatTime = (date) => {
        if (!date) return 'Not set';
        return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };


    const toggleModal = (type) => {
        setModalType(type);
        setIsModalVisible(true);
    };

    const closeModal = () => {
        setIsModalVisible(false);
    };

    const renderModalOptions = () => {
        let options = [];
        let modalHeading = '';

        if (modalType === 'eventType') {
            modalHeading = 'Select Event Type';
            options = [
                'Conference',
                'Seminar or Talk',
                'Tradeshow, Consumer Show or Expo',
                'Convention',
                'Festival or Fair',
                'Concert or Performance',
                'Screening',
            ];
        } else if (modalType === 'eventCategory') {
            modalHeading = 'Select Event Category';
            options = [
                'Music',
                'Business & Professional',
                'Food & Drink',
                'Community & Culture',
                'Performing & Visual Arts',
                'Film, Media & Entertainment',
                'Sports & Fitness',
            ];
        } else if (modalType === 'refundPolicy') {
            modalHeading = 'Refund Policy';
            options = [
                '1 day before event',
                '7 days before event',
                '30 days before event',
                'No refund at any time',
                'Not defined',
            ];
        } else if (modalType === 'privacy') {
            modalHeading = 'Select Privacy';
            options = ['Public Event', 'Private Event'];
        } else if (modalType === 'venueType') {
            modalHeading = 'Select Venue Type';
            options = ['Online', 'Offline'];
        }

        return (
            <Modal
                transparent
                visible={isModalVisible}
                animationType="fade"
                onRequestClose={closeModal}
            >
                <TouchableWithoutFeedback onPress={closeModal}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.modalContainer}>
                                <Text style={styles.modalHeading}>{modalHeading}</Text>
                                <ScrollView style={styles.modalScrollView}>
                                    {options.map((option, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            style={styles.modalOption}
                                            onPress={() => {
                                                setSelectedOption(option);
                                                closeModal();
                                            }}
                                        >
                                            <Text style={styles.modalOptionText}>{option}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.headerContainer}>
                <TouchableOpacity
                    style={styles.leftIconButton}
                    onPress={() => navigation.goBack()}
                >
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>
                <View style={styles.rightIcons}>
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => navigation.navigate('Event-preview',{ eventId: eventId})}
                    >
                        <EyeIcon size={24} color="#333" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => {
                            saveEventDetails();

                        }}
                    >
                        <CheckIcon size={24} color="#333" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={handlePublishEvent}
                    >
                        <ArrowUpTrayIcon size={24} color="#333" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Image Section */}
            <ScrollView style={styles.content}>
                <View style={styles.imageSection}>
                    <TouchableOpacity onPress={pickImage}>
                        {selectedImage ? (
                            <Image
                                source={{ uri: selectedImage }}
                                style={styles.imagePreview}
                            />
                        ) : (
                            <View style={styles.imagePlaceholder}>
                                <CameraIcon size={50} color="#6B7BFF" />
                                <Text style={styles.imagePlaceholderText}>Upload Image</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Event Details */}
                <View style={styles.eventDetails}>
                    <TextInput
                        style={styles.eventTitleInput}
                        value={title}
                        onChangeText={(text) => {
                            setTitle(text);
                            setIsDirty(true);
                        }}
                        placeholder="Event Title"
                    />
                    {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
                    <Text style={styles.eventOrganizer}>by Unnamed Organizer</Text>
                    <TextInput
                        style={styles.eventDescriptionInput}
                        value={description}
                        onChangeText={(text) => {
                            setDescription(text);
                            setIsDirty(true);
                        }}
                        placeholder="Event description goes here."
                        multiline
                    />
                    {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}

                </View>


                {/* Event Fields */}
                <View style={styles.fieldsContainer}>
                    {/* Event Start Date */}
                    <View style={styles.fieldRow}>
                        <CalendarIcon size={20} color="#6B7BFF" />
                        <View style={styles.fieldContent}>
                            <Text style={styles.fieldHeading}>Event starts</Text>
                            <View style={styles.dateTimeRow}>
                                <TouchableOpacity onPress={() => showDateTimePicker('date', 'startDate')}>
                                    <Text style={styles.fieldText}>
                                        {startDate ? formatDate(startDate) : 'Select start date'}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => showDateTimePicker('time', 'startTime')}>
                                    <Text style={styles.fieldText}>
                                        {startDate ? formatTime(startDate) : 'Select start time'}
                                    </Text>
                                </TouchableOpacity>
                            </View>



                        </View>
                        {errors.startDate && <Text style={styles.errorText}>{errors.startDate}</Text>}


                    </View>


                    {/* Event End Date */}
                    <View style={styles.fieldRow}>
                        <CalendarIcon size={20} color="#6B7BFF" />
                        <View style={styles.fieldContent}>
                            <Text style={styles.fieldHeading}>Event ends</Text>
                            <View style={styles.dateTimeRow}>
                                <TouchableOpacity onPress={() => showDateTimePicker('date', 'endDate')}>
                                    <Text style={styles.fieldText}>
                                        {endDate ? formatDate(endDate) : 'Select end date'}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => showDateTimePicker('time', 'endTime')}>
                                    <Text style={styles.fieldText}>
                                        {endDate ? formatTime(endDate) : 'Select end time'}
                                    </Text>
                                </TouchableOpacity>

                            </View>




                        </View>
                        {errors.endDate && <Text style={styles.errorText}>{errors.endDate}</Text>}
                    </View>
                    {showPicker && (
                        <DateTimePicker
                            value={
                                pickerTarget.includes('start')
                                    ? (startDate ? new Date(startDate) : new Date())
                                    : (endDate ? new Date(endDate) : new Date())
                            }
                            mode={pickerMode}
                            display={Platform.OS === 'ios' ? 'inline' : 'default'}
                            onChange={handleDateChange}
                        />
                    )}



                    {/* Venue */}
                    <View style={styles.fieldRow}>
                        <MapPinIcon size={20} color="#6B7BFF" />
                        <View style={styles.fieldContent}>
                            <Text style={styles.fieldHeading}>Venue</Text>
                            <TouchableOpacity
                                onPress={() => toggleModal('venueType')}
                            >
                                <Text style={styles.fieldText}>
                                    {venueType === 'online'
                                        ? 'Online'
                                        : venue.name || 'Select Venue'}
                                </Text>
                            </TouchableOpacity>

                        </View>
                        {errors.venueType && <Text style={styles.errorText}>{errors.venueType}</Text>}

                    </View>

                    {/* Event Type */}
                    <View style={styles.fieldRow}>
                        <TagIcon size={20} color="#6B7BFF" />
                        <View style={styles.fieldContent}>
                            <Text style={styles.fieldHeading}>Event type</Text>
                            <TouchableOpacity
                                style={styles.fieldRow}
                                onPress={() => toggleModal('eventType')}
                            >
                                <Text style={styles.fieldText}>
                                    {eventType || 'Not specified'}
                                </Text>

                            </TouchableOpacity>

                        </View>
                        {errors.eventType && <Text style={styles.errorText}>{errors.eventType}</Text>}
                    </View>

                    {/* Event Category */}
                    <View style={styles.fieldRow}>
                        <TagIcon size={20} color="#6B7BFF" />
                        <View style={styles.fieldContent}>
                            <Text style={styles.fieldHeading}>Event category</Text>

                            <TouchableOpacity
                                style={styles.fieldRow}
                                onPress={() => toggleModal('eventCategory')}
                            >
                                <Text style={styles.fieldText}>
                                    {eventCategory || 'Not specified'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                        {errors.eventCategory && <Text style={styles.errorText}>{errors.eventCategory}</Text>}
                    </View>

                    {/* Tickets */}
                    <View style={styles.fieldRow}>
                        <TicketIcon size={20} color="#6B7BFF" />
                        <TouchableOpacity
                            style={styles.fieldContent}
                            onPress={async () => {
                                if (route.params?.eventId) {
                                    // If eventId exists, navigate to Event-tickets
                                    navigation.navigate('Event-tickets', { eventId: route.params.eventId });
                                } else {
                                    // Save the event first, then navigate to Home
                                    await handleSaveAndNavigateHome();
                                }
                            }}
                        >
                            <Text style={styles.fieldHeading}>Tickets</Text>
                            <Text style={styles.fieldText}>{Tickets.length} Ticket</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Refund Policy */}
                    <View style={styles.fieldRow}>
                        <DocumentTextIcon size={20} color="#6B7BFF" />
                        <View style={styles.fieldContent}>
                            <Text style={styles.fieldHeading}>Refund policy</Text>
                            <TouchableOpacity
                                style={styles.fieldRow}
                                onPress={() => toggleModal('refundPolicy')}
                            >
                                <Text style={styles.fieldText}>
                                    {refundPolicy || 'Not specified'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                        {errors.refundPolicy && <Text style={styles.errorText}>{errors.refundPolicy}</Text>}
                    </View>

                    {/* Privacy */}
                    <View style={styles.fieldRow}>
                        <LockClosedIcon size={20} color="#6B7BFF" />
                        <View style={styles.fieldContent}>
                            <Text style={styles.fieldHeading}>Privacy</Text>
                            <TouchableOpacity
                                style={styles.fieldRow}
                                onPress={() => toggleModal('privacy')}
                            >
                                <Text style={styles.fieldText}>
                                    {privacy || 'Not specified'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                        {errors.privacy && <Text style={styles.errorText}>{errors.privacy}</Text>}
                    </View>
                </View>
            </ScrollView>
            {renderModalOptions()}
            {renderVenueModal()}
            {loading && (
                <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color="#6B7BFF" />
                    <Text style={{ color: '#6B7BFF', marginTop: 10 }}>Saving Event...</Text>
                </View>
            )}

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF',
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
    leftIconButton: {
        padding: 8,
        backgroundColor: '#FFFFFF',
        borderRadius: 50,
        elevation: 3,
    },
    rightIcons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconButton: {
        marginLeft: 10,
        padding: 8,
        backgroundColor: '#FFFFFF',
        borderRadius: 50,
        elevation: 3,
    },
    imageSection: {
        width: '100%',
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 20,
    },
    imagePlaceholder: {
        width: width * 0.9,
        height: 200,
        backgroundColor: '#F0F0F0',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
    },
    imagePlaceholderText: {
        fontSize: 16,
        color: '#6B7BFF',
        marginTop: 10,
    },
    imagePreview: {
        width: width * 0.9,
        height: 200,
        borderRadius: 10,
    },
    content: {
        flex: 1,
    },
    eventDetails: {
        padding: 20,
    },
    eventTitleInput: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000',

        marginBottom: 10,
    },
    eventOrganizer: {
        fontSize: 14,
        color: '#666',
        marginVertical: 5,
    },
    eventDescriptionInput: {
        fontSize: 14,
        color: '#333',
        textAlignVertical: 'top',

    },
    fieldsContainer: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    fieldRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    fieldContent: {
        marginLeft: 10,
        flex: 1,
    },
    fieldHeading: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
    },
    fieldText: {
        fontSize: 14,
        color: '#666',
        margin: 2
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContainer: {
        width: '80%',
        backgroundColor: '#FFF',
        borderRadius: 10,
        padding: 20,
        alignItems: 'center',
    },
    modalHeading: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
    },
    modalScrollView: {
        width: '100%',
    },
    modalOption: {
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
    },
    modalOptionText: {
        fontSize: 16,
        color: '#333',
    },
    dateTimeRow: {
        flexDirection: 'row',
        marginTop: 5,
    },
    modalOverlay1: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
    modalContainer1: { width: '80%', backgroundColor: '#FFF', padding: 20, borderRadius: 10 },
    modalHeading1: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
    searchInput: { borderWidth: 1, borderColor: '#CCC', borderRadius: 5, padding: 10, marginBottom: 10 },
    modalOption1: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#EEE' },
    modalOptionText1: { fontSize: 16, color: '#333' },
    errorText: { color: 'red', fontSize: 12, marginBottom: 2 },
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        zIndex: 999,
    },
    
});

export default EventDraftScreen;