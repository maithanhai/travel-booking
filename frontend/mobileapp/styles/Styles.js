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
        color: "#666",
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
        color: "#1f2937",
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
})