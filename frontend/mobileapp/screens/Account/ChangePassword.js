import { Alert, ScrollView, Text, View } from "react-native"
import Apis, { API_ENDPOINTS } from "../../configs/Apis"
import { Button, HelperText, TextInput } from "react-native-paper"
import Styles from "../../styles/Styles"
import { useState } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"

const ChangePassword = () =>{
    const [loading, setLoading] = useState(false)
    const [user, setUser] = useState({})
    const [err, setErr] = useState('')
    const [visiblePasswords, setVisiblePasswords] = useState({});
    const info = [{
        field: 'oldPassword',
        label: 'Mật khẩu',
        icon: 'lock',
    },{
        field: 'newPassword',
        label: 'Mật khẩu mới',
        icon: 'eye',
        secureTextEntry: true
    }, {
        field: 'confirm',
        label: 'Xác nhận mật khẩu',
        icon: 'eye',
        secureTextEntry: true
    }];

    const validate = () => {
        setErr("");
        for (let i of info.filter(f => !f.role || f.role === role)) {
            if (!(i.field in user) || !user[i.field]) {
                setErr(`Vui lòng nhập ${i.label}!`);
                return false;
            }
        }
        if (user.newPassword !== user.confirm) {
            setErr("Mật khẩu xác nhận không khớp!");
            return false;
        }
        return true;
    };

    const register = async () => {
        if (validate() === true) {
            setErr("");
            try {
                setLoading(true);
                const token = await AsyncStorage.getItem('token')
                let res = await Apis.patch(API_ENDPOINTS.changePassword,{
                        old_password:user.oldPassword,
                        new_password:user.newPassword,
                    },{
                        headers: {
                            Authorization: `Bearer ${token}`,
                    },
    }
                );
                if (res.status === 200) {
                    Alert.alert("Đổi mật khẩu","Bạn đã đổi mật khẩu thành công");
                } else {
                    setErr("Đổi mật khẩu thất bại");
                }
            } catch (ex) {
                const message = ex.response?.data?.old_password 
                setErr(message);
            } finally {
                setLoading(false);
            }
        }
    }
    return (
        <ScrollView style={Styles.registerContainer} contentContainerStyle={Styles.registerContent} showsVerticalScrollIndicator={false}>
            {err && <HelperText type="error" visible>{err}</HelperText>}
            {info.map(f=>
                <TextInput 
                    style={Styles.registerInfo}
                    value={user[f.field]} onChangeText={t=>setUser({...user,[f.field]:t})}
                    secureTextEntry={f.secureTextEntry&&!visiblePasswords[f.field]} key={f.field} label={f.label} 
                    right={<TextInput.Icon 
                        icon={f.secureTextEntry? visiblePasswords[f.field]?'eye-off':'eye' :f.icon} 
                        onPress={f.secureTextEntry
                            ?()=>{setVisiblePasswords(prev => ({...prev,[f.field]: !prev[f.field]}))}
                            :undefined} 
                    />}
                />)}
            <Button disabled={loading} onPress={register} loading={loading} mode="contained" style={Styles.registerButton}>Đổi mật khẩu</Button>
        </ScrollView>
    )
}
export default ChangePassword