import { Text, View } from "react-native"
import { MyUserContext } from "../../configs/Contexts"
import { useState } from "react"
import Apis, { API_ENDPOINTS } from "../../configs/Apis"
import { useContext } from "react"

const Profile = () =>{
    const [user,] = useContext(MyUserContext)
    const [profile,setProfile] = useState([...user])
    const [loading, setLoading] = useState(false)
    const update = async()=>{
        try{
            setLoading(true)
            await Apis.patch(API_ENDPOINTS)
        } catch(ex){
            console.error(ex)
        } finally{
            setLoading(false)
        }
    }
    {user&& (
        <View></View>
    )}

}
export default Profile