import { useEffect, useState } from "react"
import { Image, ScrollView, Text, View } from "react-native"
import Apis, { API_ENDPOINTS } from "../../configs/Apis"
import MyIndicator from "../../components/MyIndicator";
import RenderHTML from "@native-html/render";
import Styles from "../../styles/Styles";
import EmptyState from "../../components/EmptyState";
import { BOOKING_TYPE } from "../../configs/Enums";
import { Icon } from "react-native-paper";
import { useWindowDimensions } from "react-native";



const ServiceDetail = ({route}) =>{
    const serviceId = route.params.serviceId;
    const [service, setService] = useState(null)
    const [loading, setLoading] = useState(false)
    const { width } = useWindowDimensions();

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
        return <MyIndicator size={36} style={{ paddingVertical: 24 }} />;
    }

    if (service === null) {
        return <EmptyState message={"Chưa tải được dữ liệu, vui lòng thử lại!"}/>
    }

    const fields = [
        {
            key: "location",
            label: "Địa điểm",
            icon: "map-marker-outline",
            value: service.location,
        },
        {
            key: "rating",
            label: "Đánh giá",
            icon: "star-outline",
            value: service.avg_rating == null
                ? "Chưa có đánh giá"
                : `${Number(service.avg_rating).toFixed(1)}/5`,
        },
        {
            key: "departure",
            label: "Khởi hành",
            icon: "calendar-clock",
            visible: service.booking_type === "TRIP",
            value: service.departure_time
                ? new Date(service.departure_time).toLocaleString("vi-VN")
                : "Không áp dụng",
        },
        {
            key: "availability",
            label: "Số chỗ còn lại",
            icon: "ticket-outline",
            value: service.available_quantity > 0
                ? `${service.available_quantity} ${service.booking_type === BOOKING_TYPE.STAY ? "phòng" : "vé"}`
                : "Đã hết chỗ",
        },
    ]

    return (
        //Logic thêm Review => Dùng Intersection Observer, bọc bằng IOFlatList, các logic xử lý như vậy 
        <ScrollView style={Styles.detailContainer} contentContainerStyle={Styles.detailContent}>
            <Image
                source={{ uri: service.image }}
                style={Styles.detailImage}
                resizeMode="cover"
            />
            <Text style={Styles.detailName}>
                {service.name}
            </Text>
            <Text style={Styles.detailPrice}>
                {Number(service.price).toLocaleString("vi-VN")} đ/
                {service.booking_type === BOOKING_TYPE.STAY ? "phòng" : "vé"}
            </Text>
            {fields
                .filter(field => field.visible !== false)
                .map(field => (
                    <View key={field.key} style={Styles.detailField}>
                        <Icon
                            source={field.icon}
                            size={22}
                            color="gray"
                        />
                        <View style={Styles.detailFieldContent}>
                            <Text style={Styles.detailFieldLabel}>
                                {field.label}
                            </Text>
                            <Text style={Styles.detailFieldValue}>
                                {field.value}
                            </Text>
                        </View>
                    </View>
                ))}

            <Text style={Styles.detailSectionTitle}>
                Giới thiệu dịch vụ
            </Text>

            <RenderHTML
                contentWidth={width-32}
                source={{ 'html': service.description }}
            />
        </ScrollView>
    )
}
export default ServiceDetail