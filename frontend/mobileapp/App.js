import { Icon, PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MyUserContext } from './configs/Contexts';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Home from './screens/Home/Home';
import ServiceDetail from './screens/Home/ServiceDetail';
import MyBooking from './screens/MyBooking/MyBooking';
import BookingDetail from './screens/MyBooking/BookingDetail';
import Profile from './screens/Account/Profile';
import HistoryPayment from './screens/Account/HistoryPayment';
import ChangePassword from './screens/Account/ChangePassword';
import Account from './screens/Account/Account';
import CompareService from './screens/Home/CompareService';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const MainTabs = () =>{
  return (
    <Tab.Navigator initialRouteName="homeStack" screenOptions={{
      headerShown: false
    }}>
      <Tab.Screen 
        name="homeStack" 
        component={HomeStackNavigation} 
        options={{
          title: "Trang chủ",
          tabBarIcon: ({color}) => (
            <Icon source="home" size={26} color={color}/>
          ),
        }} 
      />
      <Tab.Screen 
        name="myBookingStack" 
        component={MyBookingStackNavigation} 
        options={{
          title:"Đơn đặt của tôi",
          tabBarIcon:({color})=>(
            <Icon source='cart' size={26} color={color}/>
          )}} />
      <Tab.Screen 
        name="accountStack" 
        component={AccountStackNavigation} 
        options={{
          title:"Tài khoản",
          tabBarIcon:({color})=>(
            <Icon source='account' size={26} color={color}/>
          )}} />
    </Tab.Navigator>
  )
}

const ProviderTabs = () =>{
  return (
    <Tab.Navigator initialRouteName="servicesStack" screenOptions={{
      headerShown: false
    }}>
      <Tab.Screen 
        name="servicesStack" 
        component={MyServicesNavigation} 
        options={{
          title:"Dịch vụ",
          tabBarIcon:({color})=>(
            <Icon source='home' size={26} color={color}/>
          )}} />
      <Tab.Screen 
        name="bookingsStack" 
        component={BookingsStackNavigation} 
        options={{
          title:"Đơn đặt",
          tabBarIcon:({color})=>(
            <Icon source='cart' size={26} color={color}/>
          )}} />
      <Tab.Screen 
        name="statsStack" 
        component={Stats} 
        options={{
          title:"Thống kê",
          tabBarIcon:({color})=>(
            <Icon source='chart-bar' size={26} color={color}/>
          )}} />
      <Tab.Screen 
        name="accountStack" 
        component={AccountStackNavigation} 
        options={{
          title:"Tài khoản",
          tabBarIcon:({color})=>(
            <Icon source='account' size={26} color={color}/>
          )}} />
    </Tab.Navigator>
  )
}

const HomeStackNavigation = () => {
  return (
    <Stack.Navigator screenOptions={{
      headerShown: false
    }}>
      <Stack.Screen name="home" component={Home}  />
      <Stack.Screen name="serviceDetail" component={ServiceDetail} options={{headerShown: true, title:"Chi tiết dịch vụ"}}/>
      <Stack.Screen name="compareService" component={CompareService} options={{headerShown: true, title:"So sánh dịch vụ"}} />
    </Stack.Navigator>
  )
}

const MyBookingStackNavigation = () => {
  return (
    <Stack.Navigator initialRouteName='myBooking' screenOptions={{
      headerShown: false
    }}>
      <Stack.Screen name="myBooking" component={MyBooking} />
      <Stack.Screen name="bookingDetail" component={BookingDetail} options={{headerShown: true, title:"Chi tiết đơn đặt"}} />
    </Stack.Navigator>
  )
}

const AccountStackNavigation = () => {
  // const [user,] = useContext(MyUserContext);

  // if (user && user.role === ROLE.PROVIDER) {
  //   return (
  //   <Stack.Navigator>
  //     <Stack.Screen name="profile" component={Profile} />
  //     <Stack.Screen name="providerProfile" component={ProviderProfile} />
  //     <Stack.Screen name="changePassword" component={ChangePassword} />
  //   </Stack.Navigator>
  //   )
  // }
  return (
    <Stack.Navigator initialRouteName='account' screenOptions={{
      headerShown: false
    }}>
      <Stack.Screen name="account" component={Account} />
      <Stack.Screen name="profile" component={Profile} options={{headerShown: true, title:"Thông tin tài khoản"}} />
      <Stack.Screen name="historyPayments" component={HistoryPayment} options={{headerShown: true, title:"Lịch sử thanh toán"}} />
      <Stack.Screen name="changePassword" component={ChangePassword} options={{headerShown: true, title:"Đổi mật khẩu"}} />
    </Stack.Navigator>
  )
}


const RootNavigator = () => {
  // const [user,] = useContext(MyUserContext);
  // if (user && user.role === ROLE.PROVIDER) {
  //   return <ProviderTabs />;
  // }
  return <MainTabs />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider>
        {/* <MyUserContext.Provider value={[user, dispatchUser]}> */}
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        {/* </MyUserContext.Provider> */}
      </PaperProvider>
    </SafeAreaProvider>
  );
}

