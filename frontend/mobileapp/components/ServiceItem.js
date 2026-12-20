import { Image, Text, TouchableOpacity, View } from "react-native"
import Styles from "../styles/Styles"
import { BOOKING_TYPE } from "../configs/Enums"

const ServiceItem = ({service, onPress})=>{
    return (
        <TouchableOpacity style={Styles.card} onPress={onPress}>
            <Image source={{uri: service.image}} style={Styles.cardImage}/>
            <View style={Styles.cardContent}>
                <Text>{service.name}</Text>
                <Text>{service.location}</Text>
                <Text>{service.avg_rating?`${service.avg_rating.toFixed(1)}/5` : 'Chưa có đánh giá'}</Text>
                <Text>{service.booking_type===BOOKING_TYPE.STAY ? `${service.price}đ/phòng` : `${service.price}đ/vé`}</Text>
            </View>
        </TouchableOpacity>
    )
}
export default ServiceItem