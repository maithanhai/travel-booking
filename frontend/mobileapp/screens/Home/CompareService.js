import { Image, ScrollView, Text, View } from "react-native"
import Apis, { API_ENDPOINTS } from "../../configs/Apis"
import { useEffect, useState } from "react"
import { Button, Divider } from "react-native-paper"
import Styles from "../../styles/Styles"
import { BOOKING_TYPE } from "../../configs/Enums"
import { useNavigation } from "@react-navigation/native"
import EmptyState from "../../components/EmptyState"
import MyIndicator from "../../components/MyIndicator"

const CompareService = ({route}) =>{
    const {compareServices} = route.params
    const [loading, setLoading] = useState(false)
    const [services, setServices] = useState([])
    const nav=useNavigation()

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
    if (loading) {
        return <MyIndicator size={36} style={{ paddingVertical: 24 }} />;
    }

    if (services.length !== 2) {
        return <EmptyState message={"Chưa tải được dữ liệu, vui lòng thử lại!"}/>;
    }
    const fields = [
        {
            label: "Giá dịch vụ:",
            style: Styles.comparePrice,
            render: service =>
                `${Number(service.price).toLocaleString("vi-VN")} đ/${service.booking_type === BOOKING_TYPE.STAY ? "phòng" : "vé"}`,
        },
        {
            label: "Đánh giá:",
            render: service =>
                service.avg_rating == null
                    ? "Chưa có đánh giá"
                    : `${Number(service.avg_rating).toFixed(1)}/5`,
        },
        {
            label: "Địa điểm:",
            render: service => service.location,
        },
        {
            label: "Khởi hành:",
            render: service =>
                service.departure_time
                    ? new Date(service.departure_time).toLocaleString("vi-VN")
                    : "Không áp dụng",
        },
        {
            label: "Số chỗ còn lại:",
            render: service =>
                `${service.available_quantity} ${
                    service.booking_type === "STAY" ? "phòng" : "vé"
                }`,
        },
    ]
    return (
        <ScrollView contentContainerStyle={Styles.compareContent}>
            <View style={Styles.compareRow}>
                {services.map(service => (
                    <View key={service.id} style={Styles.compareColumn}>
                        <Image
                            source={{ uri: service.image }}
                            style={Styles.compareImage}
                            resizeMode="cover"
                        />
                        <Text
                            style={Styles.compareName}
                            numberOfLines={3}
                        >
                            {service.name}
                        </Text>
                    </View>
                ))}
            </View>

            {fields.map(field => (
                <View key={field.label}>
                    <Divider style={Styles.compareDivider} />
                    <Text style={Styles.compareLabel}>{field.label}</Text>
                    <View style={Styles.compareRow}>
                        {services.map(service => (
                            <Text
                                key={service.id}
                                style={[
                                    Styles.compareColumn,
                                    Styles.compareValue,
                                    field.style,
                                ]}
                            >
                                {field.render(service)}
                            </Text>
                        ))}
                    </View>
                </View>
            ))}
            <View style={[Styles.compareRow, Styles.compareActions]}>
                <Button
                    mode="contained"
                    style={[Styles.compareColumn, Styles.compareDetailButton]}
                    onPress={()=>{nav.navigate("serviceDetail",{serviceId:services[0].id})}}
                >
                    Xem chi tiết
                </Button>
                <Button
                    mode="contained"
                    style={[Styles.compareColumn, Styles.compareDetailButton]}
                    onPress={()=>{nav.navigate("serviceDetail",{serviceId:services[1].id})}}
                >
                    Xem chi tiết
                </Button>
            </View>
        </ScrollView>
    )
}
export default CompareService