import { Image, Text, View } from "react-native"
import Styles from "../../styles/Styles"
import { List } from "react-native-paper"

const Account = () =>{
    const infos=[
        {
            title:'Thông tin tài khoản',
            iconLeft:'account-outline',
            iconRight:'chevron-right'
        },
        {
            title:'Lịch sử thanh toán',
            iconLeft:'credit-card-clock-outline',
            iconRight:'chevron-right'
        },
        {
            title:'Đổi mật khẩu',
            iconLeft:'lock-reset',
            iconRight:'chevron-right'
        },
        {
            title:'Đăng xuất',
            iconLeft:'logout',
            iconRight:'chevron-right'
        },
        
    ]
    return (
        <View style={Styles.container}>
            <View>
                <Image source="" style={{borderRadius:"50%",borderWidth:1,height:100,width:100}}/>
                <Text></Text>
            </View>
            <View>
                {infos.map((info)=>(
                    <List.Item
                        title={info.title}
                        titleStyle={info.iconLeft==='logout'?{color:"red"}:undefined}
                        left={props => <List.Icon {...props} 
                            icon={info.iconLeft} 
                            color={info.iconLeft==='logout'?"red":undefined}/>}
                        right={props => <List.Icon {...props} icon={info.iconRight} />}
                        onPress={()=>{}}
                    />
                ))}
            </View>
        </View>
    )
}
export default Account