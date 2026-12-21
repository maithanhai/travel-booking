import { Icon, Text } from "react-native-paper"
import Styles from "../styles/Styles"
import { View } from "react-native"

const EmptyState = ({message}) =>{
    return (
        <View style={Styles.emptyState}>
            <Icon source="text-box-search-outline" size={48} color="gray" />
            <Text variant="bodyMedium" style={Styles.emptyStateMessage}>
                {message}
            </Text>
        </View>
    )
}
export default EmptyState