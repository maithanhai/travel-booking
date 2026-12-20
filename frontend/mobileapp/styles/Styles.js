import { StyleSheet } from "react-native"

export default StyleSheet.create({
    container:{
        flex: 1,
        justifyContent: 'center',
        marginTop: 50,
    },
    row:{
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    margin:{
        margin: 5,
    },
    padding:{
        padding: 10,
    },
    box: {
        width: 100,
        height: 100,
        borderRadius: 10,
    },
    card:{flex:1,flexDirection:'row',marginTop:10},
    cardImage:{height:100, width:100,borderRadius:10},
    cardContent:{flex:1, padding:10}
})