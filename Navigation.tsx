import 'react-native-gesture-handler';
import { enableScreens } from 'react-native-screens';
import { View, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeIcon, MagnifyingGlassIcon, HeartIcon, TicketIcon, UserIcon, PlusIcon, ChartBarIcon, NewspaperIcon, ClipboardDocumentCheckIcon, PresentationChartLineIcon } from 'react-native-heroicons/outline';
import React, { useContext, useMemo } from 'react';
import Homescreen from './screens/Homescreen';
import AccountScreen from './screens/Accountscreen';
import Splashscreen from './screens/Splashscreen';
import AuthEmailScreen from './screens/Authemailscreen';
import EmailLoginScreen from './screens/Emailloginscreen';
import EmailRegisterScreen from './screens/Emailregisterscreen';
import EventCreationScreen from './screens/Event_creationscreen';
import EventDashboardScreen from './screens/Event_dashboardscreen';
import EventCheckinScreen from './screens/Event_checkinscreen';
import EventOrderScreen from './screens/Event_orderscreen';
import EventSellScreen from './screens/Event_sellsecreen';
import AuthScreen from './screens/Authscreen';
import EventOrderDetailScreen from "./screens/Event_orderdetailscreen"
import SearchAttendeesScreen from "./screens/Search_attendeesscreen"
import SearchOrderScreen from "./screens/Search_orderscreen"
import CheckinQRScreen from "./screens/Checkin_QRscreen"
import EventDraftScreen from "./screens/Event_draftscreen"
import TicketAddingScreen from "./screens/Ticket_addingscreen"
import FreeTicketScreen from "./screens/Free_ticketscreen"
import PaidTicketScreen from "./screens/Paid_ticketscreen"
import EventPreviewScreen from "./screens/Event_previewscreen"
import EventShareScreen from "./screens/Event_sharescreen"
import ReceiptShareScreen from "./screens/Receipt_sharescreen"
import EditProfileScreen from './screens/Editprofilescreen';
import OnlineEventMeetingLinkScreen from './screens/Onlineeventmeetinglinkscreen';
import { AuthContext } from './AuthContext';

const { width, height } = Dimensions.get('window');
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Custom Tab Bar
const CustomTabBar = ({ state, descriptors, navigation }) => {
    const iconSize = useMemo(() => (width < 400 ? 24 : 28), [width]);

    const getIcon = (routeName, isFocused) => {
        const color = isFocused ? '#ffffff' : '#999'; // Blue for active, grey for inactive
        switch (routeName) {
            case 'Home':
                return <HomeIcon width={iconSize} height={iconSize} color={color} />;
            case 'Event':
                return <PlusIcon width={iconSize} height={iconSize} color={color} />;
            case 'Account':
                return <UserIcon width={iconSize} height={iconSize} color={color} />;
            default:
                return <HomeIcon width={iconSize} height={iconSize} color={color} />;
        }
    };

    return (
        <View style={styles.wrapper}>
            <View style={styles.tabBar}>
                {state.routes.map((route, index) => {
                    const { options } = descriptors[route.key];
                    const isFocused = state.index === index;

                    const onPress = () => {
                        const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };

                    return (
                        <TouchableOpacity key={index} onPress={onPress} style={styles.tab}>
                            <View style={isFocused ? styles.focusedTab : null}>
                                {getIcon(route.name, isFocused)}
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

const CustomTabBar1 = ({ state, descriptors, navigation }) => {
    const iconSize = useMemo(() => (width < 400 ? 24 : 28), [width]);

    const getIcon1 = (routeName, isFocused) => {
        const color = isFocused ? '#ffffff' : '#999'; // Blue for active, grey for inactive
        switch (routeName) {
            case 'Dashbord':
                return <ChartBarIcon width={iconSize} height={iconSize} color={color} />;
            case 'Sell':
                return <PresentationChartLineIcon width={iconSize} height={iconSize} color={color} />;
            case 'Checkin':
                return <ClipboardDocumentCheckIcon width={iconSize} height={iconSize} color={color} />;
            case 'Order':
                return <NewspaperIcon width={iconSize} height={iconSize} color={color} />;

            default:
                return <ChartBarIcon width={iconSize} height={iconSize} color={color} />;
        }
    };

    return (
        <View style={styles.wrapper}>
            <View style={styles.tabBar}>
                {state.routes.map((route, index) => {
                    const { options } = descriptors[route.key];
                    const isFocused = state.index === index;

                    const onPress = () => {
                        const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };

                    return (
                        <TouchableOpacity key={index} onPress={onPress} style={styles.tab}>
                            <View style={isFocused ? styles.focusedTab : null}>
                                {getIcon1(route.name, isFocused)}
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

// Stack Navigators for Screens
const HomeStack = () => (
    <Stack.Navigator>
        <Stack.Screen name="Home" component={Homescreen} options={{ headerShown: false }} />
    </Stack.Navigator>
);
const EventStack = () => (
    <Stack.Navigator>
        <Stack.Screen name="Event" component={EventCreationScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
);

const AccountStack = () => (
    <Stack.Navigator>
        <Stack.Screen name="Account" component={AccountScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
);

const DashboardStack = ({ route }) => {
    const { eventId } = route.params || {};
    console.log("Received eventId in DashboardStack:", eventId);

    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Dashbord"
                component={EventDashboardScreen}
                initialParams={{ eventId }} // Pass eventId to EventDashboardScreen
                options={{ headerShown: false }}
            />
        </Stack.Navigator>
    );
};


const SellStack = () => (
    <Stack.Navigator>
        <Stack.Screen name="Sell" component={EventSellScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
);

const CheckinStack = ({ route }) => {
    const { eventId } = route.params || {};
    console.log("Received eventId in orderStack:", eventId);
    return (
        <Stack.Navigator>
            <Stack.Screen name="Checkin" component={EventCheckinScreen} options={{ headerShown: false }} initialParams={{ eventId }} />
        </Stack.Navigator>
    );
};

const OrderStack = ({ route }) => {
    const { eventId } = route.params || {};
    console.log("Received eventId in orderStack:", eventId);
    return (
        <Stack.Navigator>
            <Stack.Screen name="Order" component={EventOrderScreen} options={{ headerShown: false }} initialParams={{ eventId }} />
        </Stack.Navigator>
    );
};

// Main Tab Navigator
const MainTabs = () => (
    <Tab.Navigator
        screenOptions={{
            headerShown: false,
            tabBarStyle: {
                backgroundColor: 'transparent',
                position: 'absolute',
                borderTopWidth: 0,
                elevation: 0,
            },
        }}
        tabBar={(props) => <CustomTabBar {...props} />}
    >
        <Tab.Screen name="Home" component={HomeStack} options={{ tabBarLabel: 'Home' }} />
        <Tab.Screen name="Event" component={EventStack} options={{ tabBarLabel: 'Event' }} />
        <Tab.Screen name="Account" component={AccountStack} options={{ tabBarLabel: 'Account' }} />

    </Tab.Navigator>
);

const MainTabs1 = ({ route }) => {
    const { eventId } = route.params || {};
    console.log("Received eventId in MainTabs1:", eventId);

    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: 'transparent',
                    position: 'absolute',
                    borderTopWidth: 0,
                    elevation: 0,
                },
            }}
            tabBar={(props) => <CustomTabBar1 {...props} />}
        >
            <Tab.Screen
                name="Dashbord"
                component={DashboardStack}
                options={{ tabBarLabel: 'Dashbord' }}
                initialParams={{ eventId }} // Pass eventId as initialParams
            />
            <Tab.Screen
                name="Sell"
                component={SellStack}
                options={{ tabBarLabel: 'Sell' }}
                initialParams={{ eventId }} // Pass eventId as initialParams
            />
            <Tab.Screen
                name="Checkin"
                component={CheckinStack}
                options={{ tabBarLabel: 'Checkin' }}
                initialParams={{ eventId }} // Pass eventId as initialParams
            />
            <Tab.Screen
                name="Order"
                component={OrderStack}
                options={{ tabBarLabel: 'Order' }}
                initialParams={{ eventId }} // Pass eventId as initialParams
            />
        </Tab.Navigator>
    );
};


// Main Navigation Container
const Navigation = () => {
    const { isLoggedIn, currentUser } = useContext(AuthContext);


    return (
        <NavigationContainer>
            <Stack.Navigator>
                {isLoggedIn ? (
                    <>
                        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
                        <Stack.Screen name="Dashbord" component={MainTabs1} options={{ headerShown: false }} />
                        <Stack.Screen name="Order-detail" component={EventOrderDetailScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Search-attendees" component={SearchAttendeesScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Search-order" component={SearchOrderScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Checkin-qr" component={CheckinQRScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Event-draft" component={EventDraftScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Event-tickets" component={TicketAddingScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Free-ticket" component={FreeTicketScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Paid-ticket" component={PaidTicketScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Event-preview" component={EventPreviewScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Event-share" component={EventShareScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Event-ticketshare" component={ReceiptShareScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Profile-edit" component={EditProfileScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="event-meetinglink" component={OnlineEventMeetingLinkScreen} options={{ headerShown: false }} />
                    </>

                ) : (
                    <>
                        <Stack.Screen name="Splash" component={Splashscreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Auth-email" component={AuthEmailScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Auth-login" component={EmailLoginScreen} options={{ headerShown: false }} />
                        <Stack.Screen name="Auth-register" component={EmailRegisterScreen} options={{ headerShown: false }} />


                    </>

                )}


            </Stack.Navigator>
        </NavigationContainer>
    );
};

// Styles for the custom tab bar
const styles = StyleSheet.create({
    wrapper: {
        backgroundColor: 'transparent',
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 10,
        marginHorizontal: 30,
    },
    tabBar: {
        flexDirection: 'row',
        height: height * 0.1,
        backgroundColor: '#ECECEC',
        justifyContent: 'space-around',
        overflow: 'hidden',
        borderRadius: 20,
        elevation: 3,
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',

    },
    focusedTab: {
        backgroundColor: '#6B7BFF',
        borderRadius: 20,
        padding: width * 0.052,
    },
});

export default Navigation;
