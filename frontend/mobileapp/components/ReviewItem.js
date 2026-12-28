import { Image, View } from "react-native"
import { Icon, Text } from "react-native-paper";
import 'moment/locale/vi'
import Styles from "../styles/Styles";
import moment from "moment";

const ReviewItem = ({review})=>{
    const stars=[]
    for (let i = 1; i <= 5; i++) {
    stars.push(
        <Icon
            key={i}
            source={i <= review.rating ? 'star' : 'star-outline'}
            size={12}
            color={i <= review.rating ? 'yellow' : 'gray'}
        />
        );
    }
    return (
        <View style={Styles.reviewContainer}>
            <View style={Styles.reviewInfo}>
                <Image style={Styles.reviewImage} source={{uri:review.customer_avatar}}/>
                <View style={Styles.reviewDetails}>
                    <Text style={Styles.reviewAuthor}>{review.customer_name}</Text>
                    <View style={Styles.reviewMetaRow}>
                        <View style={Styles.reviewStars}>{stars}</View>
                        <Text style={Styles.reviewDate}>•  {moment(review.created_date).fromNow()}</Text>
                    </View>
                </View>
            </View>
            <Text style={Styles.reviewComment}>{review.comment}</Text>
        </View>
    )
}

export default ReviewItem