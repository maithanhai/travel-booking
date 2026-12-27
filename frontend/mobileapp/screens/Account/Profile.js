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
    const [newAvatar, setNewAvatar] = useState(null)
    const avatarUri = newAvatar?.uri || profile.avatar
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const info = [{
            field: 'first_name',
            label: 'Tên',
            icon: 'text',
            value: profile.first_name
        }, {
            field: 'last_name',
            label: 'Họ và tên lót',
            icon: 'text',
            value: profile.last_name
        },{
            field: 'phone',
            label: 'Số điện thoại',
            icon: 'phone-outline',
            value: profile.phone
        },{
            field: 'email',
            label: 'Địa chỉ email',
            icon: 'email-outline',
            value: profile.email
        }
    ];
    const pickImage = async ()=>{
            let { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
            if (status !== 'granted') {
                alert("Permissions denied!");
            } else {
                const result = await ImagePicker.launchImageLibraryAsync();
                if (!result.canceled)
                    setNewAvatar(result.assets[0]);
            }
        }
    const update = async ()=>{
        try {
            setLoading(true)
            const form = new FormData();
            for (const {field} of info) {
                form.append(field, profile[field]??'');
            }
            if (newAvatar) {
                form.append('avatar', {
                    uri: newAvatar.uri,
                    name: newAvatar.fileName || 'avatar.jpg',
                    type: newAvatar.mimeType || 'image/jpeg',
                });
            }
            const token = await AsyncStorage.getItem('token')
            let res = await Apis.patch(API_ENDPOINTS.currentUser,form,{
                headers: {
                    "Content-Type":"multipart/form-data",
                    Authorization:`Bearer ${token}`
                },
            });
            dispatch({type:'LOGIN',payload:res.data})
            setProfile({...res.data})
            setNewAvatar(null)
            setSuccess(true)
        } catch(ex){
            Alert.alert("Cập nhật thất bại","Vui lòng kiểm tra lại thông tin")
        } finally{
            setLoading(false)
        }
    }
    
    return (
        <ScrollView style={Styles.registerContainer} contentContainerStyle={Styles.registerContent} showsVerticalScrollIndicator={false}>
            {avatarUri && <Image source={{uri: avatarUri}} style={Styles.registerAvatar}/>}
            <TouchableOpacity onPress={pickImage} style={Styles.registerPickImage}>
                <Icon source='camera' size={24}/>
                <Text>Chọn ảnh đại diện</Text>
            </TouchableOpacity>
            {success&&<HelperText type="info" visible={success}>Cập nhật thành công!</HelperText>}
            {info.map(f=>(
                <TextInput 
                    style={Styles.registerInfo}
                    value={f.value} onChangeText={t=>setProfile((prev)=>({...prev,[f.field]:t}))}
                    key={f.field} label={f.label} 
                    right={<TextInput.Icon icon={f.icon}/>}
                />
            ))}
            <Button disabled={loading} loading={loading} mode="contained" onPress={update}>Cập nhật</Button>
        </ScrollView>
    )
}
export default Profile