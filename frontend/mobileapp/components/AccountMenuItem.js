import { Button } from "react-native-paper"

const AccountMenuItem = ({title, icon, onHandle}) =>{
    return (
        <Button title={title} icon={icon} onPress={onHandle}></Button>
    )
}

export default AccountMenuItem