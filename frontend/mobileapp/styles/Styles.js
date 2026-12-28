import { StyleSheet } from "react-native"

export default StyleSheet.create({
    //project
    container:{
        flex: 1,
        justifyContent: 'center',
        marginTop: 50,
        marginBottom:10,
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
    //Card
    card: {
        flexDirection: "row",
        alignItems: "stretch",
        marginTop: 10,
        padding: 8,
        gap: 10,
        borderWidth: 1,
        borderColor: "white",
        borderRadius: 12,
        backgroundColor: "white",
    },
    cardImageWrapper: {
        width: "40%",
        aspectRatio: 1,
        alignSelf: "flex-start",
        position: "relative",
        borderRadius: 8,
        overflow: "hidden",
    },
    cardImage: {
        width: "100%",
        height: "100%",
    },
    cardCheckbox: {
        position: "absolute",
        top: 3,
        left: 3,
        borderRadius: "30%",
        backgroundColor:"white"
    },
    cardContent: {
        flex: 1,
        minWidth: 0,
        paddingVertical: 2,
        gap: 4,
    },
    cardName: {
        fontSize: 15,
        lineHeight: 21,
        fontWeight: "700",
    },
    cardLocation: {
        fontSize: 13,
        lineHeight: 18,
    },
    cardDeparture: {
        fontSize: 12,
        lineHeight: 18,
    },
    cardRating: {
        fontSize: 13,
        lineHeight: 18,
        color: "red",
    },
    cardPrice: {
        fontSize: 16,
        lineHeight: 22,
        fontWeight: "700",
        color: "green",
    },
    cardAvailability: {
        fontSize: 12,
        lineHeight: 18,
    },
    //Filter
    filterOverlay: {
        flex: 1,
        justifyContent: "center",
        padding: 20,
        backgroundColor:'rgba(0, 0, 0, 0.5)'
    },
    filterContent: {
        maxHeight: "85%",
        backgroundColor: "white",
        borderRadius: 10,
        padding: 20,
    },
    filterHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
    },
    filterTitle: {
        flex: 1,
        fontSize: 20,
        fontWeight: "700",
    },
    filterGroup: {
        marginBottom: 20,
    },
    filterLabel: {
        fontSize: 15,
        fontWeight: "600",
        marginBottom: 8,
    },
    filterInputOutline: {
        borderRadius: 10,
    },
    filterDateInput: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: 56,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: "gray",
        borderRadius: 10,
    },
    filterPlaceholder: {
        flex: 1,
        color: "gray",
        fontSize: 16,
    },
    filterRow: {
        flexDirection: "row",
        gap: 12,
    },
    filterPriceInput: {
        flex: 1,
        minWidth: 0,
    },
    filterActions: {
        flexDirection: "row",
        gap: 12,
        marginTop: 8,
    },
    filterAction: {
        flex: 1,
        borderRadius: 10,
    },
    //toolbar
    serviceToolbar: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 8,
        gap: 10,
    },
    serviceToolbarFilter: {
        borderRadius: 5,
    },
    serviceToolbarSort: {
        flex: 1,
        minWidth: 0,
    },
    serviceToolbarButton: {
        borderRadius: 5,
    },
    serviceToolbarButtonContent: {
        minHeight: 44,
    },
    serviceToolbarMenu: {
        borderRadius: 12,
    },
    //compare bar
    compareBar: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginHorizontal: 10,
        marginTop: 8,
        padding: 10,
        borderRadius: 20,
        backgroundColor: "white",
    },
    compareBarLabel: {
        flex: 1,
        fontSize: 14,
        fontWeight: "600",
    },
    compareBarActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    compareBarButton: {
        borderRadius: 10,
    },
    //empty state
    emptyState: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 40,
        paddingHorizontal: 24,
        gap: 12,
    },
    emptyStateMessage: {
        textAlign: "center",
        color: "#666",
        lineHeight: 22,
    },
    // Compare screen
    compareContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 24,
    },
    compareRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 16,
    },
    compareColumn: {
        flex: 1,
        minWidth: 0,
    },
    compareImagePlaceholder: {
        aspectRatio: 4 / 3,
        backgroundColor: "white",
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
    compareImage: {
        width: "100%",
        aspectRatio: 4 / 3,
        borderRadius: 10,
    },
    compareName: {
        marginTop: 10,
        minHeight: 60,
        lineHeight: 20,
        fontWeight: "700",
    },
    compareLabel: {
        fontSize: 13,
        fontWeight: "600",
        marginBottom: 8,
    },
    compareValue: {
        fontSize: 14,
        lineHeight: 21,
    },
    comparePrice: {
        fontSize: 16,
        lineHeight: 23,
        fontWeight: "700",
        color: "green",
    },
    compareDivider: {
        marginVertical: 16,
    },
    compareActions: {
        marginTop: 24,
    },
    compareDetailButton: {
        borderRadius: 10,
    },
    //detail service
    detailField: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        paddingVertical: 10,
    },
    detailFieldContent: {
        flex: 1,
        minWidth: 0,
    },
    detailFieldLabel: {
        fontSize: 12,
        marginBottom: 4,
    },
    detailFieldValue: {
        fontSize: 14,
        lineHeight: 21,
    },
    detailContainer: {
        flex: 1,
        backgroundColor: "white",
    },
    detailContent: {
        padding: 16,
        paddingBottom: 32,
    },
    detailImage: {
        width: "100%",
        aspectRatio: 4 / 3,
        borderRadius: 10,
        marginBottom: 20,
    },
    detailName: {
        fontSize: 22,
        lineHeight: 30,
        fontWeight: "700",
        marginBottom: 8,
    },
    detailPrice: {
        fontSize: 20,
        lineHeight: 28,
        fontWeight: "700",
        color: "green",
        marginBottom: 16,
    },
    detailSectionTitle: {
        fontSize: 17,
        lineHeight: 24,
        fontWeight: "700",
        marginTop: 20,
        marginBottom: 8,
    },
    loginContainer: {
        flex: 1,
        padding: 16,
        gap: 12,
    },
    loginTitle:{
        fontSize:30,
        textAlign:"center"   
    },
    authRegisterLink: {
        color: "green",
        fontWeight: "700",
    },
    accountContainer: {
        flex: 1,
        padding: 16,
        gap: 20,
    },
    accountHeader: {
        alignItems: "center",
        gap: 12,
        paddingVertical: 16,
    },
    accountAvatar: {
        width: 120,
        height: 120,
        borderRadius: "50%",
    },
    accountMenu: {
        gap:12
    },
    accountMenuItem:{
        backgroundColor:"white",
        borderRadius:10
    },
    // register
    registerContainer: {
        flex: 1,
        marginTop: 50,
        paddingHorizontal: 20,
    },
    registerContent: {
        paddingBottom: 48,
        gap: 16,
    },
    registerRole: {
        marginBottom: 8,
    },
    registerInfo: {
        width: "100%",
    },
    registerPickImage: {
        alignItems: "center",
        justifyContent: "center",
        flexDirection:'row'
    },
    registerAvatar: {
        width: 120,
        height: 120,
        borderRadius: "50%",
        alignSelf: "center",
    },
    registerButton: {
        marginTop: 8,
    },
    //review item
    reviewContainer: {
        padding: 12,
        backgroundColor: "lightgray",
        borderRadius:10
    },
    reviewInfo: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
    },
    reviewImage: {
        width: 42,
        height: 42,
        borderRadius: 50,
        marginRight: 10,
    },
    reviewDetails: {
        flex: 1,
        justifyContent: "center",
    },
    reviewAuthor: {
        fontSize: 15,
        fontWeight: "600",
        marginBottom: 2,
    },
    reviewMetaRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    reviewStars: {
        flexDirection: "row",
        alignItems: "center",
    },
    reviewDate: {
        fontSize: 12,
        color: "gray",
    },
    reviewComment: {
        fontSize: 14,
        lineHeight: 20,
    },
    screenWrapper: {
        flex: 1,
        backgroundColor:"white"
    },
    bookButton:{
        marginHorizontal:"20%",
        borderRadius:20,
        marginBottom:5
    }
    
})