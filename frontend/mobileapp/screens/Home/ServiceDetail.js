import { useEffect, useState, useRef } from "react";
import { Image, Text, View, useWindowDimensions } from "react-native";
import { IOFlatList, InView } from "react-native-intersection-observer";
import Apis, { API_ENDPOINTS } from "../../configs/Apis";
import MyIndicator from "../../components/MyIndicator";
import RenderHTML from "@native-html/render";
import Styles from "../../styles/Styles";
import EmptyState from "../../components/EmptyState";
import { BOOKING_TYPE } from "../../configs/Enums";
import { Button, Icon } from "react-native-paper";
import ReviewItem from "../../components/ReviewItem";
import { useNavigation } from "@react-navigation/native";

const ServiceDetail = ({route}) => {
    const serviceId = route.params.serviceId;
    const { width } = useWindowDimensions();
    const [service, setService] = useState(null);
    const [loading, setLoading] = useState(false);
    const [reviews, setReviews] = useState([]);
    const [loadingReviews, setLoadingReviews] = useState(false);
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const nav = useNavigation()

    const [shouldLoadReviews, setShouldLoadReviews] = useState(false);

    const loadService = async () => {
        try {
            setLoading(true);
            let res = await Apis.get(API_ENDPOINTS.serviceDetail(serviceId));
            setService(res.data);
        } catch (ex) {
            console.error(ex);
        } finally {
            setLoading(false);
        }
    };

    const loadReviews = async (currentPage = 1) => {
        try {
            setLoadingReviews(true);
            let res = await Apis.get(`${API_ENDPOINTS.reviews(serviceId)}?page=${currentPage}`);
            setReviews(prev => 
                currentPage === 1 ? res.data.results : [...prev, ...res.data.results]
            );
            setHasNext(res.data.next !== null);
        } catch (ex) {
            console.error(ex);
        } finally {
            setLoadingReviews(false);
        }
    };

    useEffect(() => {
        setService(null);
        setReviews([]);
        setPage(1);
        setHasNext(false);
        setShouldLoadReviews(false);
        loadService();
    }, [serviceId]);

    useEffect(() => {
        if (shouldLoadReviews) {
            loadReviews(page);
        }
    }, [shouldLoadReviews, page]);

    const loadMore = () => {
        if (!loadingReviews && hasNext && shouldLoadReviews) {
            setPage(prev => prev + 1);
        }
    };

    const handleReviewSectionInView = (inView) => {
        if (inView && !shouldLoadReviews) {
            setShouldLoadReviews(true);
        }
    };

    if (loading) {
        return <MyIndicator size={36} style={{paddingVertical:24}} />;
    }

    if (service === null) {
        return <EmptyState message={"Chưa tải được dữ liệu, vui lòng thử lại!"} />;
    }

    const fields = [
        {
            key: "location",
            label: "Địa điểm",
            icon: "map-marker-outline",
            value: service.location,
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
    ];

    const renderServiceDetail = () => (
        <View>
            <Image
                source={{ uri: service.image }}
                style={Styles.detailImage}
                resizeMode="cover"
            />
            <Text style={Styles.detailName}>{service.name}</Text>
            <Text style={Styles.detailPrice}>
                {Number(service.price).toLocaleString("vi-VN")} đ/
                {service.booking_type === BOOKING_TYPE.STAY ? "phòng" : "vé"}
            </Text>

            {fields
                .filter(field => field.visible !== false)
                .map(field => (
                    <View key={field.key} style={Styles.detailField}>
                        <Icon source={field.icon} size={22} color="gray" />
                        <View style={Styles.detailFieldContent}>
                            <Text style={Styles.detailFieldLabel}>{field.label}</Text>
                            <Text style={Styles.detailFieldValue}>{field.value}</Text>
                        </View>
                    </View>
                ))}

            <Text style={Styles.detailSectionTitle}>Giới thiệu dịch vụ</Text>
            <RenderHTML
                contentWidth={width - 32}
                source={{ html: service.description }}
            />

            {/* VÙNG QUAN SÁT INTERSECTION OBSERVER */}
            <InView onChange={handleReviewSectionInView}>
                <View style={Styles.reviewSectionHeader}>
                    <Text style={Styles.detailSectionTitle}>
                        Đánh giá ({service.avg_rating ? `${Number(service.avg_rating).toFixed(1)}/5.0` : "Chưa có"})
                    </Text>
                </View>
            </InView>
        </View>
    );

    return (
        <View style={Styles.screenWrapper}>
            <IOFlatList
                style={Styles.detailContainer}
                contentContainerStyle={Styles.detailContent}
                data={reviews}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => <ReviewItem review={item} />}
                ListHeaderComponent={renderServiceDetail}
                onEndReached={loadMore}
                onEndReachedThreshold={0.3}
                ListFooterComponent={
                    loadingReviews? <MyIndicator size={24} style={{paddingVertical:16}} /> : null
                }
                ListEmptyComponent={
                    !loadingReviews && shouldLoadReviews 
                    ? <EmptyState message={"Chưa có đánh giá cho dịch vụ này"}/>
                    : null
                }
            />
            <Button
                style={Styles.bookButton}
                mode="contained"
                disabled={service.available_quantity <= 0}
                onPress={() => nav.navigate("booking", { service })}
            >
                {service.available_quantity <= 0
                    ? "Đã hết chỗ"
                    : service.booking_type === BOOKING_TYPE.STAY
                        ? "Đặt phòng ngay"
                        : "Đặt vé ngay"}
            </Button>
        
        </View>
    );
};

export default ServiceDetail;
