import AsyncStorage from "@react-native-async-storage/async-storage"
import { useContext, useState } from "react"
import { ScrollView } from "react-native"
import { Alert } from "react-native"
import { Button, HelperText, TextInput } from "react-native-paper"
import { MyUserContext } from "../../configs/Contexts"
import Styles from "../../styles/Styles"
import Apis, { API_ENDPOINTS } from "../../configs/Apis"

const ProviderProfile = () =>{
    const [user,dispatch] = useContext(MyUserContext)
    const [profile,setProfile] = useState({...user})
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const info = [{
            field: 'company_name',
            label: 'Tên công ty',
            icon: 'office-building-outline',
            value: profile.company_name
        }, {
            field: 'address',
            label: 'Địa chỉ',
            icon: 'map-marker-outline',
            value: profile.address
        },{
            field: 'description',
            label: 'Mô tả',
            value: profile.description
        }
    ];
    const update = async ()=>{
        try {
            setLoading(true)
            const form = new FormData();
            for (const {field} of info) {
                form.append(field, profile[field]??'');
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
            setSuccess(true)
        } catch(ex){
            Alert.alert("Cập nhật thất bại","Vui lòng kiểm tra lại thông tin")
        } finally{
            setLoading(false)
        }
    }
    
    return (
        <ScrollView style={Styles.registerContainer} contentContainerStyle={Styles.registerContent} showsVerticalScrollIndicator={false}>
            {info.map(f=>(
                <TextInput 
                    style={Styles.registerInfo}
                    multiline={f.field==="description"}
                    numberOfLines={f.field==="description"?5:undefined}
                    value={f.value} onChangeText={t=>setProfile((prev)=>({...prev,[f.field]:t}))}
                    key={f.field} label={f.label} 
                    right={<TextInput.Icon icon={f.icon}/>}
                />
            ))}
            {success&&<HelperText type="info" visible={success}>Cập nhật thành công!</HelperText>}
            <Button disabled={loading} loading={loading} mode="contained" onPress={update}>Cập nhật</Button>
        </ScrollView>
    )
}
export default ProviderProfile