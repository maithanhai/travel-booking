import { useContext, useState } from "react"
import { Alert, Text, View } from "react-native"
import { Button, HelperText, TextInput } from "react-native-paper"
import { useNavigation } from "@react-navigation/native"
import Apis, { API_ENDPOINTS } from "../../configs/Apis"
import AsyncStorage from "@react-native-async-storage/async-storage"
import Styles from "../../styles/Styles"
import { MyUserContext } from "../../configs/Contexts"
import { ROLE } from "../../configs/Enums"

const Login = ()=>{
    const [auth, setAuth] = useState({})
    const [,dispatch] = useContext(MyUserContext)
    const [loading,setLoading] = useState(false)
    const [errMsg, setErrMsg] = useState()
    const [visiblePassword, setVisiblePassword] = useState({});
    const nav = useNavigation()
    const CLIENT_ID = process.env.EXPO_PUBLIC_CLIENT_ID
    const CLIENT_SECRET = process.env.EXPO_PUBLIC_CLIENT_SECRET

    const login = async()=>{
        if (loading) return
        try {
            setLoading(true)
            setErrMsg("");
            const tokenRes = await Apis.post(API_ENDPOINTS.login,{
                grant_type:"password",
                username:auth.username,
                password:auth.password,
                client_id:CLIENT_ID,
                client_secret:CLIENT_SECRET
            })
            const userRes = await Apis.get(API_ENDPOINTS.currentUser,{
                headers:{
                    Authorization: `Bearer ${tokenRes.data.access_token}`
                }
            })
            const user = userRes.data
            if (user.role===ROLE.PROVIDER&&!user.is_approved){
                Alert.alert("Chờ phê duyệt","Tài khoản nhà cung cấp đang chờ phê duyệt")
                return
            }
            await AsyncStorage.multiSet([
                ["token",tokenRes.data.access_token],
                ["refreshToken",tokenRes.data.refresh_token]
            ])
            dispatch({type:"LOGIN",payload: userRes.data})
            nav.navigate("account");
        } catch(ex){
            if (ex.response?.data?.error === "invalid_grant") {
                    setErrMsg("Tài khoản hoặc mật khẩu không chính xác!")
                } else {
                    Alert.alert("Đăng nhập thất bại", "Vui lòng thử lại.");
                }
            console.log("Login error:", {
                status: ex.response?.status,
                data: ex.response?.data,
                message: ex.message,
            })
        } finally{
            setLoading(false)
        }
    }
    return (
        <View style={Styles.loginContainer}>
            <Text style={Styles.loginTitle}>Đăng nhập</Text>
            <TextInput
                mode="outlined"
                label="Tên đăng nhập"
                value={auth.username}
                onChangeText={text => setAuth(prev => ({ ...prev, username: text }))}
                right={<TextInput.Icon icon="account-outline" />}
            />

            <TextInput
                mode="outlined"
                label="Mật khẩu"
                value={auth.password}
                secureTextEntry={!visiblePassword.password}
                onChangeText={text => setAuth(prev => ({ ...prev, password: text }))}
                right={<TextInput.Icon
                    icon={visiblePassword.password ? 'eye-off' : 'eye'}
                    onPress={() =>setVisiblePassword(prev => ({...prev,password: !prev.password}))}
                />}
            />
            {!!errMsg && (<HelperText type="error" visible>{errMsg}</HelperText>)}
            <Button  mode="contained" loading={loading} disabled={loading} onPress={login}>
                Đăng nhập
            </Button>
            <Text>
                Bạn chưa có tài khoản?{" "}
                <Text
                    style={Styles.authRegisterLink}
                    onPress={() => nav.navigate("register")}
                >
                    Đăng ký
                </Text>
            </Text>
        </View>
    )
}
export default Login