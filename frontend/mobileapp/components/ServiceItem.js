import { Image, Text, TouchableOpacity, View } from "react-native"
import Styles from "../styles/Styles"
import { BOOKING_TYPE } from "../configs/Enums"
import { Checkbox } from "react-native-paper"

const ServiceItem = ({service, onPress, selected, onToggleCompare})=>{
    return (
        <TouchableOpacity style={Styles.card} onPress={onPress}>
            <View style={Styles.cardImageWrapper}>
                <Image
                    source={{ uri: service.image }}
                    style={Styles.cardImage}
                    resizeMode="cover"
                />
                <View style={Styles.cardCheckbox}>
                    <Checkbox.Android
                        status={selected?"checked":"unchecked"}
                        onPress={e=>{
                            e.stopPropagation();
                            onToggleCompare();
                        }}
                    />
                </View>
            </View>
            <View style={Styles.cardContent}>
                <Text style={Styles.cardName} numberOfLines={2}>{service.name}</Text>
                <Text style={Styles.cardLocation} numberOfLines={1}>Địa điểm: {service.location}</Text>
                {service.booking_type === "TRIP" && service.departure_time && (
                    <Text style={Styles.cardDeparture}>
                        Khởi hành:{" "}
                        {new Date(service.departure_time).toLocaleString("vi-VN", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                        })}
                    </Text>
                )}
                <Text style={Styles.cardRating}>Đánh giá: {service.avg_rating?`${service.avg_rating.toFixed(1)}/5` : 'chưa có'}</Text>
                <Text style={Styles.cardPrice}>{
                    service.booking_type===BOOKING_TYPE.STAY 
                        ? `Giá: ${Number(service.price).toLocaleString("vi-VN")}đ/phòng` 
                        : `Giá: ${Number(service.price).toLocaleString("vi-VN")}đ/vé`
                }</Text>
                <Text style={Styles.cardAvailability}>
                    {service.available_quantity>0
                        ? `Còn ${service.available_quantity} ${service.booking_type === "STAY" ? "phòng" : "vé"}`
                        : "Đã hết chỗ"}
                </Text>
            </View>
        </TouchableOpacity>
    )
}
export default ServiceItem