import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import QRCodeScanner from 'react-native-qrcode-scanner';
import { RNCamera } from 'react-native-camera';
import { ChevronLeftIcon, MagnifyingGlassIcon } from 'react-native-heroicons/outline';
import { useNavigation } from '@react-navigation/native'

const CheckinQRScreen = () => {
    const navigation = useNavigation()
    const [scanResult, setScanResult] = useState(null);

    const handleQRCodeScanned = (e: { data: React.SetStateAction<null>; }) => {
        setScanResult(e.data);
        Alert.alert('QR Code Scanned', `Data: ${e.data}`, [
            { text: 'OK', onPress: () => console.log('OK Pressed') },
        ]);
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.headerContainer}>
                <TouchableOpacity style={styles.iconButton} onPress={() => navigation.goBack()}>
                    <ChevronLeftIcon size={24} color="#333" />
                </TouchableOpacity>

                <View style={styles.titleContainer}>
                    <Text style={styles.titleText}>Scan QR Code</Text>
                </View>
                <TouchableOpacity style={styles.iconButton} >
                    <MagnifyingGlassIcon size={24} color="#333" />
                </TouchableOpacity>


            </View>

            {/* QR Code Scanner */}
            <QRCodeScanner
                onRead={handleQRCodeScanned}
                flashMode={RNCamera.Constants.FlashMode.off}
                topContent={<Text style={styles.instructionText}>Align the QR code within the frame</Text>}
                bottomContent={
                    <TouchableOpacity style={styles.scanAgainButton} onPress={() => setScanResult(null)}>
                        <Text style={styles.scanAgainButtonText}>Scan Again</Text>
                    </TouchableOpacity>
                }
                cameraStyle={styles.camera}
            />

            {/* Scan Result */}
            {scanResult && (
                <View style={styles.resultContainer}>
                    <Text style={styles.resultText}>Scanned Data:</Text>
                    <Text style={styles.resultData}>{scanResult}</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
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
    instructionText: {
        fontSize: 16,
        color: '#FFFFFF',
        textAlign: 'center',
        marginBottom: 20,
    },
    camera: {
        height: 400,
        marginTop: 10,
    },
    scanAgainButton: {
        backgroundColor: '#6B7BFF',
        padding: 10,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
    },
    scanAgainButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    resultContainer: {
        marginTop: 20,
        padding: 15,
        backgroundColor: '#F9F9F9',
        borderRadius: 10,
        marginHorizontal: 20,
    },
    resultText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333333',
        marginBottom: 5,
    },
    resultData: {
        fontSize: 14,
        color: '#777777',
    },
});

export default CheckinQRScreen;


