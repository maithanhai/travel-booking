import { useState } from "react"
import { Alert, Image, ScrollView, Text, TouchableOpacity, View } from "react-native"
import { ROLE } from "../../configs/Enums"
import { Button, HelperText, Icon, SegmentedButtons, TextInput } from "react-native-paper"
import Styles from "../../styles/Styles"
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from "@react-navigation/native"
import Apis, { API_ENDPOINTS } from "../../configs/Apis"


const Register = ()=>{
    const [loading, setLoading] = useState(false)
    const [user, setUser] = useState({})
    const [role, setRole] = useState(ROLE.CUSTOMER)
    const [err, setErr] = useState('')
    const nav=useNavigation()
    const [visiblePasswords, setVisiblePasswords] = useState({});
    const info = [{
        field: 'first_name',
        label: 'Tên',
        icon: 'text'
    }, {
        field: 'last_name',
        label: 'Họ và tên lót',
        icon: 'text'
    },{
        field: 'phone',
        label: 'Số điện thoại',
        icon: 'phone-outline'
    },{
        role: ROLE.PROVIDER,
        field:'company_name',
        label:'Tên công ty',
        icon:'office-building-outline'
    },{
        role: ROLE.PROVIDER,
        field:'address',
        label:'Địa chỉ',
        icon:'map-marker-outline'
    },
    {
        field: 'username',
        label: 'Tên đăng nhập',
        icon: 'account-outline'
    }, {
        field: 'password',
        label: 'Mật khẩu',
        icon: 'eye',
        secureTextEntry: true
    }, {
        field: 'confirm',
        label: 'Xác nhận mật khẩu',
        icon: 'eye',
        secureTextEntry: true
    }];

    const pickImage = async ()=>{
        let { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (status !== 'granted') {
            alert("Permissions denied!");
        } else {
            const result = await ImagePicker.launchImageLibraryAsync();
            if (!result.canceled)
                setUser({...user, 'avatar': result.assets[0]});
        }
    }

    const validate = () => {
        setErr("");
        for (let i of info.filter(f => !f.role || f.role === role)) {
            if (!(i.field in user) || !user[i.field]) {
                setErr(`Vui lòng nhập ${i.label}!`);
                return false;
            }
        }
        if (!user.avatar) {
            setErr("Vui lòng chọn ảnh đại diện!");
            return false;
        }
        if (user.password !== user.confirm) {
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
                let form = new FormData();
                form.append("role", role);
                for (let key of Object.keys(user)) {
                    if (key !== "confirm") {
                        if (key === "avatar") {
                            form.append("avatar", {
                                uri: user.avatar.uri,
                                name: user.avatar.fileName || "avatar.jpg",
                                type: user.avatar.mimeType || "image/jpeg",
                            });
                        } else {
                            form.append(key, user[key]);
                        }
                    }
                }
                let res = await Apis.post(API_ENDPOINTS.register,form,{
                        headers: {
                            "Content-Type":
                                "multipart/form-data",
                        },
                    }
                );
                if (res.status === 201) {
                    if (role === ROLE.PROVIDER) {
                        Alert.alert("Đăng ký thành công","Tài khoản cho nhà cung cấp của bạn đang chờ phê duyệt");
                    } else {
                        Alert.alert("Đăng ký tài khoản","Đăng ký thành công!");
                    }
                    nav.navigate("login");
                } else {
                    setErr("Đăng ký thất bại!");
                }
            } catch (ex) {
                console.error(ex)
            } finally {
                setLoading(false);
            }
        }
    }
    return (
        <ScrollView style={Styles.registerContainer} contentContainerStyle={Styles.registerContent} showsVerticalScrollIndicator={false}>
            <SegmentedButtons
                style={Styles.registerRole}
                value={role}
                onValueChange={setRole}
                buttons={[
                {
                    value: ROLE.CUSTOMER,
                    label: 'Cho khách hàng',
                },
                {
                    value: ROLE.PROVIDER,
                    label: 'Cho nhà cung cấp',
                },
                ]}
            />
            {user.avatar && <Image source={{uri: user.avatar.uri}} style={Styles.registerAvatar}/>}
            <TouchableOpacity onPress={pickImage} style={Styles.registerPickImage}>
                <Icon source='camera' size={24}/>
                <Text>Chọn ảnh đại diện</Text>
            </TouchableOpacity>
            {err && <HelperText type="error" visible>{err}</HelperText>}
            {info.filter(f=>!f.role || f.role===role).map(f=>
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
            <Button disabled={loading} onPress={register} loading={loading} mode="contained" style={Styles.registerButton}>Đăng ký</Button>
            <Text>
                Bạn đã có tài khoản?{" "}
                    <Text
                        style={Styles.authRegisterLink}
                        onPress={() => nav.navigate("login")}
                    >
                        Đăng nhập
                    </Text>
            </Text>
        </ScrollView>
    )
}
export default Register