import { Text, View } from "react-native"
import Apis, { API_ENDPOINTS } from "../../configs/Apis"
import { useEffect, useState } from "react"

const CompareService = ({route}) =>{
    const {compareServices} = route.params
    const [loading, setLoading] = useState(false)
    const [services, setServices] = useState([])

    const loadServices = async() =>{
        console.info(compareServices)
        try{
            setLoading(true)
            const [res1, res2] = await Promise.all([
                Apis.get(API_ENDPOINTS.serviceDetail(compareServices[0].id)),
                Apis.get(API_ENDPOINTS.serviceDetail(compareServices[1].id))
            ])
            setServices([res1.data,res2.data])
        } catch(ex){
            console.error(ex)
        } finally{
            setLoading(false)
        }
    }
    useEffect(()=>{
        loadServices()
    },[compareServices])
    return (
        <View>
            <Text>Hello, World!</Text>
        </View>
    )
}
export default CompareService