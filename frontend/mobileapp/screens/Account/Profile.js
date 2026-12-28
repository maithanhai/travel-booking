import { Alert, Image, ScrollView, Text, TouchableOpacity, View } from "react-native"
import { MyUserContext } from "../../configs/Contexts"
import { useState } from "react"
import Apis, { API_ENDPOINTS } from "../../configs/Apis"
import { useContext } from "react"
import Styles from "../../styles/Styles"
import { Button, HelperText, Icon, TextInput } from "react-native-paper"
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from "@react-native-async-storage/async-storage"


const Profile = () =>{
    const [user,dispatch] = useContext(MyUserContext)
    const [profile,setProfile] = useState({...user})
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [err,setErr] = useState('')
    const info = [{
            field: 'first_name',
            label: 'Tên',
            icon: 'text',
        }, {
            field: 'last_name',
            label: 'Họ và tên lót',
            icon: 'text',
        },{
            field: 'phone',
            label: 'Số điện thoại',
            icon: 'phone-outline',
        },{
            field: 'email',
            label: 'Địa chỉ email',
            icon: 'email-outline',
        }
    ];
    const pickImage = async ()=>{
            let { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
            if (status !== 'granted') {
                alert("Permissions denied!");
            } else {
                const result = await ImagePicker.launchImageLibraryAsync();
                if (!result.canceled)
                    setProfile({...profile,'avatar':result.assets[0]});
            }
        }
    const validate = ()=>{
        for (let i of info){
            if (profile[i.field]===''&&i.field!=='email'){
                setErr(`Vui lòng nhập ${i.label}`)
                return false
            }
        }
        return true
    }
    const update = async ()=>{
        if (validate()){
            const form = new FormData();
                for (let i of info) 
                    form.append(i.field, profile[i.field]);
                if (profile.avatar?.uri) {
                    form.append('avatar', {
                        uri: profile.avatar.uri,
                        name: profile.avatar.fileName,
                        type: 'image/jpeg',
                    });
                }
            try {
                setLoading(true)
                setErr('')
                const token = await AsyncStorage.getItem('token')
                let res = await Apis.patch(API_ENDPOINTS.currentUser,form,{
                    headers: {
                        "Content-Type":"multipart/form-data",
                        Authorization:`Bearer ${token}`
                    },
                });
                dispatch({type:'LOGIN',payload:res.data})
                setProfile({...res.data})
                setSuccess(true)
            } catch(ex){
                Alert.alert("Cập nhật thất bại","Vui lòng kiểm tra lại thông tin")
            } finally{
                setLoading(false)
            }
        }
    }
    
    return (
        <ScrollView style={Styles.registerContainer} contentContainerStyle={Styles.registerContent} showsVerticalScrollIndicator={false}>
            {profile.avatar && <Image source={{uri: profile.avatar?.uri || profile.avatar}} style={Styles.registerAvatar}/>}
            <TouchableOpacity onPress={pickImage} style={Styles.registerPickImage}>
                <Icon source='camera' size={24}/>
                <Text>Chọn ảnh đại diện</Text>
            </TouchableOpacity>
            {err&&<HelperText type="error" visible={err}>{err}</HelperText>}
            {success&&<HelperText type="info" visible={success}>Cập nhật thành công!</HelperText>}
            {info.map(f=>(
                <TextInput 
                    style={Styles.registerInfo}
                    value={profile[f.field]} onChangeText={t=>setProfile({...profile,[f.field]:t})}
                    key={f.field} label={f.label} 
                    right={<TextInput.Icon icon={f.icon}/>}
                />
            ))}
            <Button disabled={loading} loading={loading} mode="contained" onPress={update}>Cập nhật</Button>
        </ScrollView>
    )
}
export default Profile