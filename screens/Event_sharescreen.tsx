import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    StyleSheet,
    SafeAreaView,
    ScrollView,
} from 'react-native';
import { ChevronLeftIcon, LinkIcon, EnvelopeIcon, Bars3Icon } from 'react-native-heroicons/outline';
import { useNavigation } from '@react-navigation/native'

const EventShareScreen = () => {
    const navigation = useNavigation()
    const eventDetails = {
        date: 'Sat, 18 Jan, 2025, 7:00 am',
        title: 'Testing Online Event',
        bannerUrl: 'https://images.unsplash.com/photo-1519985176271-adb1088fa94c',
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header Section */}
            <View style={styles.headerContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>

                <View style={styles.titleContainer}>
                    <Text style={styles.titleText}>Share</Text>
                </View>


            </View>

            {/* Main Content */}
            <ScrollView contentContainerStyle={styles.contentContainer}>
                {/* Event Banner */}
                <Image
                    source={{ uri: eventDetails.bannerUrl }}
                    style={styles.eventBanner}
                />

                {/* Event Info */}
                <View style={styles.eventInfoContainer}>
                    <Text style={styles.eventDate}>{eventDetails.date}</Text>
                    <Text style={styles.eventTitle}>{eventDetails.title}</Text>
                </View>

                {/* Share Options */}
                <TouchableOpacity style={styles.shareOption}>
                    <LinkIcon size={24} color="#333" />
                    <Text style={styles.shareOptionText}>Copy Link</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.shareOption}>
                    <EnvelopeIcon size={24} color="#333" />
                    <Text style={styles.shareOptionText}>Email</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.shareOption}>
                    <Bars3Icon size={24} color="#333" />
                    <Text style={styles.shareOptionText}>More</Text>
                </TouchableOpacity>
            </ScrollView>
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
    titleText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    contentContainer: {
        padding: 20,
    },
    eventBanner: {
        width: '100%',
        height: 200,
        borderRadius: 10,
        marginBottom: 20,
    },
    eventInfoContainer: {
        backgroundColor: '#FFFFFF',
        padding: 15,
        borderRadius: 10,
        marginBottom: 20,
    },
    eventDate: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
    eventTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    shareOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        backgroundColor: '#FFFFFF',
        marginBottom: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#DDD',
    },
    shareOptionText: {
        fontSize: 16,
        color: '#333',
        marginLeft: 10,
    },
});

export default EventShareScreen;
