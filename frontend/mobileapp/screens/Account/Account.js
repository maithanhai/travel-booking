import { Alert, Image, Text, View } from "react-native"
import Styles from "../../styles/Styles"
import { List } from "react-native-paper"
import { useContext } from "react"
import { MyUserContext } from "../../configs/Contexts"
import AsyncStorage from "@react-native-async-storage/async-storage"
import Apis, { API_ENDPOINTS } from "../../configs/Apis"
import { useNavigation } from "@react-navigation/native"
import { ROLE } from "../../configs/Enums"
import Login from "../Auth/Login"
import { useState } from "react"
import MyIndicator from "../../components/MyIndicator"

const Account = () =>{
    const [user,dispatch] = useContext(MyUserContext)
    const [loading, setLoading] = useState(false)
    const CLIENT_ID = process.env.EXPO_PUBLIC_CLIENT_ID
    const CLIENT_SECRET = process.env.EXPO_PUBLIC_CLIENT_SECRET
    const nav=useNavigation()

    const infos=[
        {
            title:'Thông tin tài khoản',
            iconLeft:'account-outline',
            onPress:()=>{nav.navigate("profile")}
        },
        {
            role:ROLE.CUSTOMER,
            title:'Lịch sử thanh toán',
            iconLeft:'credit-card-clock-outline',
            onPress:()=>{nav.navigate('historyPayments')}
        },
        {
            role:ROLE.PROVIDER,
            title:'Thông tin nhà cung cấp',
            iconLeft:'account-outline',
            onPress:()=>{nav.navigate('profileProvider')}
        },
        {
            title:'Đổi mật khẩu',
            iconLeft:'lock-reset',
            onPress:()=>{nav.navigate("changePassword")}
        },
        {
            title:'Đăng xuất',
            iconLeft:'logout',
            onPress:()=>handleLogout()
        },
    ]

    const handleLogout = async() =>{
        Alert.alert("Đăng xuất", "Bạn có chắc chắn đăng xuất?",[
            {text:"Hủy", style:"cancel"},{
                text:"Đăng xuất",
                onPress: async()=>{
                    try{
                        setLoading(true)
                        const refreshToken = await AsyncStorage.getItem("refreshToken")
                        if (refreshToken){
                            await Apis.post(API_ENDPOINTS.logout,{
                                token:refreshToken,
                                client_id:CLIENT_ID,
                                client_secret:CLIENT_SECRET
                            })
                        }
                    } catch(ex){
                        console.error(ex)
                    } finally{
                        await AsyncStorage.multiRemove(["token","refreshToken"])
                        dispatch({type:"LOGOUT"})
                        setLoading(false)
                    }
                },
                style:"destructive"
            }
        ])
    }

    if (!user) {
        return (
            <View style={{ flex: 1, paddingTop: 30 }}>
                <Login />
            </View>
        );
    }
    return (
        <View style={Styles.accountContainer}>
            <View style={Styles.accountHeader}>
                <Image source={{uri: user.avatar}} style={Styles.accountAvatar}/>
                <Text>{user.username}</Text>
            </View>
            <View style={Styles.accountMenu}>
                {infos.filter(info => !info.role || info.role === user.role).map(info => (
                        <List.Item key={info.title} style={Styles.accountMenuItem} title={info.title}
                            titleStyle={info.iconLeft === "logout"? {color: "red"}: undefined}
                            left={props => (<List.Icon {...props} 
                                icon={info.iconLeft} color={info.iconLeft === "logout"? "red": props.color}/>)}
                            right={props => loading&&info.iconLeft==='logout'
                                ?<MyIndicator size='small'/>
                                :<List.Icon {...props} icon="chevron-right" />}
                            onPress={info.onPress}
                        />
                    ))}
            </View>
        </View>
    );
}
export default Account