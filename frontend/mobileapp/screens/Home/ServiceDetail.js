import { useEffect, useState } from "react"
import { Image, ScrollView, Text, View } from "react-native"
import Apis, { API_ENDPOINTS } from "../../configs/Apis"
import MyIndicator from "../../components/MyIndicator";
import RenderHTML from "@native-html/render";
import Styles from "../../styles/Styles";



const ServiceDetail = ({route}) =>{
    const serviceId = route.params.serviceId;
    const [service, setService] = useState(null)
    const [loading, setLoading] = useState(false)

    const loadingService = async() =>{
        try {
            setLoading(true)
            let res = await Apis.get(API_ENDPOINTS.serviceDetail(serviceId))
            setService(res.data)
        } catch(ex){
            console.error(ex)
        } finally{
            setLoading(false)
        }
    }

    useEffect(()=>{
        loadingService()
    },[serviceId])

    if (loading) {
        return <MyIndicator/>
    }

    if (service === null) {
    return <Text>Chưa tải được dữ liệu dịch vụ.</Text>;
    }

    return (
        <ScrollView style={Styles.padding}>
            <Image source={{uri:service.image}} style={Styles.cardImage}/>
            <Text style={{color:'lightgreen'}}>{service.name}</Text>
            <Text>{service.price}</Text>
            <Text>{service.location}</Text>
            <Text>{service.departure_time}</Text>
            <Text>{service.available_quantity}</Text>
            <Text>{service.avg_rating}</Text>
            <RenderHTML source={{
                'html':service.description
            }}/>
        </ScrollView>
    )
}
export default ServiceDetail