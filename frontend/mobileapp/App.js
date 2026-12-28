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
import Login from './screens/Auth/Login';
import Register from './screens/Auth/Register';
import { useContext, useReducer } from 'react';
import { ROLE } from './configs/Enums';
import { MyUserReducer } from './reducers/UserReducer';
import Stats from './screens/Stats/Stats';
import ProviderBooking from './screens/ProviderBooking/ProviderBooking';
import Service from './screens/Service/Service';
import ProviderProfile from './screens/Account/ProviderProfile';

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
        name="login" 
        component={Login} 
        options={{
          title:"Đăng nhập",
          tabBarIcon:({color})=>(
            <Icon source='account' size={26} color={color}/>
          )}} />
      <Tab.Screen 
        name="register" 
        component={Register} 
        options={{
          title:"Đăng ký",
          tabBarIcon:({color})=>(
            <Icon source='account-plus' size={26} color={color}/>
          )}} />
    </Tab.Navigator>
  )
}
const CustomerTabs = () =>{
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
    <Tab.Navigator initialRouteName="serviceStack" screenOptions={{
      headerShown: false
    }}>
      <Tab.Screen 
        name="serviceStack" 
        component={MyServiceStackNavigation} 
        options={{
          title:"Dịch vụ",
          tabBarIcon:({color})=>(
            <Icon source='home' size={26} color={color}/>
          )}} />
      <Tab.Screen 
        name="bookingStack" 
        component={BookingStackNavigation} 
        options={{
          title:"Đơn đặt",
          tabBarIcon:({color})=>(
            <Icon source='cart' size={26} color={color}/>
          )}} />
      <Tab.Screen 
        name="statStack" 
        component={StatStackNavigation} 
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
  return (
    <Stack.Navigator initialRouteName='account' screenOptions={{
      headerShown: false
    }}>
      <Stack.Screen name="account" component={Account} />
      <Stack.Screen name="profile" component={Profile} options={{headerShown: true, title:"Thông tin tài khoản"}} />
      <Stack.Screen name="historyPayments" component={HistoryPayment} options={{headerShown: true, title:"Lịch sử thanh toán"}} />
      <Stack.Screen name="changePassword" component={ChangePassword} options={{headerShown: true, title:"Đổi mật khẩu"}} />
      <Stack.Screen name="login" component={Login} options={{headerShown: false, title:"Đăng nhập tài khoản"}} />
      <Stack.Screen name="register" component={Register} options={{headerShown: false, title:"Đăng ký tài khoản"}} />
      <Stack.Screen name="profileProvider" component={ProviderProfile} options={{headerShown: true, title:"Thông tin nhà cung cấp"}} />
    </Stack.Navigator>
  )
}

const MyServiceStackNavigation=()=>{
  return (
    <Stack.Navigator>
      <Stack.Screen name="service" component={Service}/>
    </Stack.Navigator>
  )
}
const BookingStackNavigation=()=>{
  return (
    <Stack.Navigator>
      <Stack.Screen name="providerBooking" component={ProviderBooking}/>
    </Stack.Navigator>
  )
}

const StatStackNavigation=()=>{
  return (
    <Stack.Navigator>
      <Stack.Screen name="stat" component={Stats}/>
    </Stack.Navigator>
  )
}


const RootNavigator = () => {
  const [user,] = useContext(MyUserContext);
  if (user?.role === ROLE.PROVIDER) {
    return <ProviderTabs />;
  }
  else if (user?.role === ROLE.CUSTOMER){
    return <CustomerTabs/>
  }
  return <MainTabs />;
}

export default function App() {
  const [user,dispatch] = useReducer(MyUserReducer,null)
  return (
    <SafeAreaProvider>
      <PaperProvider>
        <MyUserContext.Provider value={[user, dispatch]}> 
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        </MyUserContext.Provider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

