import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    Modal,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { ChevronLeftIcon, CheckIcon, TrashIcon, ChevronDownIcon } from 'react-native-heroicons/outline';
import { useNavigation, useRoute } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import axioss from "../utils/axios/axios"


const FreeTicketScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();

    const [eventId, setEventId] = useState(null);  // Store Event ID
    const [ticketId, setTicketId] = useState(null);  // Store Ticket ID
    const [loading, setLoading] = useState(false);
    const [fetchingTicket, setFetchingTicket] = useState(false);

    const [ticketName, setTicketName] = useState('');
    const [description, setDescription] = useState('');
    const [quantity, setQuantity] = useState('');
    const [salesStart, setSalesStart] = useState('Immediately');
    const [salesEnd, setSalesEnd] = useState('Never');
    const [salesStartDateTime, setSalesStartDateTime] = useState(null);
    const [salesEndDateTime, setSalesEndDateTime] = useState(null);

    const [dropdownVisible, setDropdownVisible] = useState(false);
    const [currentDropdown, setCurrentDropdown] = useState('');

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [pickerMode, setPickerMode] = useState('date');
    const [pickerTarget, setPickerTarget] = useState('');
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (route.params?.eventId) {
            setEventId(route.params.eventId);
        }
        if (route.params?.ticketId) {
            setTicketId(route.params.ticketId);
            fetchTicketDetails(route.params.eventId, route.params.ticketId);
        }
    }, [route.params]);

    const fetchTicketDetails = async (eventId, ticketId) => {
        try {
            setFetchingTicket(true);
            const response = await axioss.get(`/event-ticket?eventId=${eventId}&ticketId=${ticketId}`);
            const ticket = response.data.profiledata.ticket;

            if (ticket) {
                setTicketName(ticket.name);
                setDescription(ticket.description);
                setQuantity(ticket.quantity.toString());
                setSalesStartDateTime(ticket.salesStartDate ? new Date(ticket.salesStartDate) : null);
                setSalesEndDateTime(ticket.salesEndDate ? new Date(ticket.salesEndDate) : null);
                setSalesStart(ticket.salesStartDate ? 'On date & time' : 'Immediately');
                setSalesEnd(ticket.salesEndDate ? 'On date & time' : 'Never');
            }
        } catch (error) {
            console.error('Error fetching ticket details:', error);
            Alert.alert('Error', 'Failed to load ticket details.');
        } finally {
            setFetchingTicket(false);
        }
    };



    const handleDelete = async () => {
        if (!ticketId) return;
    
        try {
            const response = await axioss.delete(`/event-ticket?eventId=${eventId}&ticketId=${ticketId}`);
            console.log(response.data.profiledata);
            
            
            if (response.data.profiledata.status === false) {
                // Handle custom backend error messages
                Alert.alert("Error", response.data.profiledata.message);
                return;
            }
    
            Alert.alert("Deleted", "Ticket deleted successfully");
            navigation.goBack();
    
        } catch (error) {
            console.error("Error deleting ticket:", error.response?.data.profiledata || error.message); 
    
            // Handle different error responses
            if (error.response) {
                // Server response with status code but failed request
                Alert.alert("Error", error.response.data?.profiledata.message || "Failed to delete ticket");
            } else if (error.request) {
                // No response received (network issue)
                Alert.alert("Network Error", "Please check your internet connection and try again.");
            } else {
                // Other unknown errors
                Alert.alert("Error", "Something went wrong while deleting the ticket.");
            }
        }
    };


    const validateForm = () => {
        let newErrors = {};

        if (!ticketName.trim()) {
            newErrors.ticketName = 'Ticket name is required';
        }
        if (!description.trim()) {
            newErrors.description = 'Description is required';
        }
        if (!quantity || isNaN(quantity) || Number(quantity) <= 0) {
            newErrors.quantity = 'Quantity must be a positive number';
        }
        if (salesStart === 'On date & time' && !salesStartDateTime) {
            newErrors.salesStart = 'Please select a sales start date and time';
        }
        if (salesEnd === 'On date & time' && !salesEndDateTime) {
            newErrors.salesEnd = 'Please select a sales end date and time';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };


    const handleSave = async () => {
        if (!validateForm()) return;

        const ticketData = {
            type: 'free',
            name: ticketName,
            description,
            quantity: Number(quantity),
            salesStartDate: salesStart === 'Immediately' ? new Date() : salesStartDateTime,
            salesEndDate: salesEnd === 'Never' ? null : salesEndDateTime,
            eventId: eventId
        };
        console.log(ticketData);


        try {
            setLoading(true);
            if (ticketId) {
                // If editing, send update request
                await axioss.put(`/event-freeticketedit?eventId=${eventId}&ticketId=${ticketId}`, ticketData);

                Alert.alert('Success', 'Ticket updated successfully');
            } else {
                // If creating, send create request
                await axioss.post('/event-freeticket', ticketData);
                Alert.alert('Success', 'Ticket saved successfully');
            }
            navigation.goBack();
        } catch (error) {
            console.error('Error saving ticket:', error);
            Alert.alert('Error', 'Failed to save ticket');
        } finally {
            setLoading(false);
        }
    };

    // Dropdown Toggle
    const toggleDropdown = (dropdown) => {
        if (currentDropdown === dropdown) {
            setDropdownVisible(false);
            setCurrentDropdown('');
        } else {
            setDropdownVisible(true);
            setCurrentDropdown(dropdown);
        }
    };

    // Handle Dropdown Selection
    const selectDropdownValue = (dropdown, value) => {
        if (dropdown === 'salesStart') {
            setSalesStart(value);
            if (value === 'On date & time') showDateTimePicker('date', 'salesStart');
        }
        if (dropdown === 'salesEnd') {
            setSalesEnd(value);
            if (value === 'On date & time') showDateTimePicker('date', 'salesEnd');
        }
        setDropdownVisible(false);
    };

    // Show DateTime Picker
    const showDateTimePicker = (mode, target) => {
        setPickerMode(mode);
        setPickerTarget(target);
        setShowDatePicker(true);
    };

    // Handle Date/Time Change
    const handleDateChange = (event, selectedDate) => {
        if (Platform.OS === 'android' && event.type === 'dismissed') {
            setShowDatePicker(false);
            return;
        }

        if (pickerTarget === 'salesStart') {
            setSalesStartDateTime(selectedDate);
        } else if (pickerTarget === 'salesEnd') {
            setSalesEndDateTime(selectedDate);
        }

        setShowDatePicker(false);
    };

    const formatDate = (date) => {
        if (!date) return '';
        return new Date(date).toLocaleString();
    };
    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.headerContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>

                <View style={styles.titleContainer}>
                    <Text style={styles.titleText}>Free ticket</Text>
                </View>
                <TouchableOpacity style={styles.iconButton} onPress={handleDelete}>
                    <TrashIcon size={24} color="#333" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconButton} onPress={handleSave}>
                    <CheckIcon size={24} color="#333" />
                </TouchableOpacity>
            </View>
            {fetchingTicket ? (
                <ActivityIndicator size="large" color="#6B7BFF" style={styles.loader} />
            ) : (
                <ScrollView contentContainerStyle={styles.formContainer}>
                    {/* Ticket Name */}
                    <Text style={styles.label}>Ticket name</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter a short, distinct name"
                        value={ticketName}
                        onChangeText={setTicketName}
                    />
                    {errors.ticketName && <Text style={styles.errorText}>{errors.ticketName}</Text>}

                    {/* Description */}
                    <Text style={styles.label}>Description</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Optional details"
                        value={description}
                        onChangeText={setDescription}
                    />
                    {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}

                    {/* Quantity */}
                    <Text style={styles.label}>Quantity</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="0"
                        keyboardType="numeric"
                        value={quantity}
                        onChangeText={setQuantity}
                    />
                    {errors.quantity && <Text style={styles.errorText}>{errors.quantity}</Text>}

                    {/* Sales Start */}
                    <Text style={styles.label}>Sales start</Text>
                    <TouchableOpacity
                        style={styles.dropdownButton}
                        onPress={() => toggleDropdown('salesStart')}
                    >
                        <Text>{salesStart === 'On date & time' && salesStartDateTime ? formatDate(salesStartDateTime) : salesStart}</Text>
                        <ChevronDownIcon size={20} color="#333" />
                    </TouchableOpacity>
                    {errors.salesStart && <Text style={styles.errorText}>{errors.salesStart}</Text>}

                    {/* Sales End */}
                    <Text style={styles.label}>Sales end</Text>
                    <TouchableOpacity
                        style={styles.dropdownButton}
                        onPress={() => toggleDropdown('salesEnd')}
                    >
                        <Text>{salesEnd === 'On date & time' && salesEndDateTime ? formatDate(salesEndDateTime) : salesEnd}</Text>
                        <ChevronDownIcon size={20} color="#333" />
                    </TouchableOpacity>
                    {errors.salesEnd && <Text style={styles.errorText}>{errors.salesEnd}</Text>}
                </ScrollView>

            )}


            {showDatePicker && (
                <DateTimePicker
                    value={new Date()}
                    mode={pickerMode}
                    display="default"
                    onChange={handleDateChange}
                />
            )}

            {/* Dropdown Modal */}
            {dropdownVisible && (
                <Modal transparent animationType="fade">
                    <TouchableOpacity
                        style={styles.modalOverlay}
                        onPress={() => setDropdownVisible(false)}
                    >
                        <View style={styles.dropdownContainer}>
                            {['Immediately', 'On date & time'].map((option, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={styles.dropdownOption}
                                    onPress={() => selectDropdownValue(currentDropdown, option)}
                                >
                                    <Text>{option}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </TouchableOpacity>
                </Modal>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF',
        paddingHorizontal: 20,
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingVertical: 10,
        paddingHorizontal: 10,
        borderRadius: 30,
        elevation: 2,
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
    formContainer: {
        paddingTop: 20,
    },
    label: {
        fontSize: 14,
        color: '#333',
        marginVertical: 5,
    },
    input: {
        backgroundColor: '#F5F5F5',
        borderRadius: 8,
        padding: 10,
        color: '#333',
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#DDD',
    },
    dropdownButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 8,
        padding: 10,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#DDD',
    },
    dropdownText: {
        fontSize: 16,
        color: '#333',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dropdownContainer: {
        backgroundColor: '#FFF',
        width: '80%',
        borderRadius: 8,
        padding: 10,
    },
    dropdownOption: {
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
    },
    dropdownOptionText: {
        fontSize: 16,
        color: '#333',
    },
    errorText: { color: 'red', fontSize: 12, marginBottom: 10 },
    loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

export default FreeTicketScreen;
