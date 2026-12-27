import { useEffect, useState } from "react"
import { Alert, FlatList, ScrollView, Text, View } from "react-native"
import { Button, Chip, Menu, Searchbar } from "react-native-paper";
import Styles from "../../styles/Styles";
import Apis, { API_ENDPOINTS } from "../../configs/Apis";
import MyIndicator from "../../components/MyIndicator";
import ServiceItem from "../../components/ServiceItem";
import { useNavigation } from "@react-navigation/native";
import ServiceFilterModal from "../../components/ServiceFilterModal";
import EmptyState from "../../components/EmptyState";

const Home = () =>{
    const [categories, setCategories] = useState([]);
    const [services, setServices] = useState([]);
    const [cateId, setCateId] = useState(null);
    const [loading, setLoading] = useState(false)
    const [q, setQ] = useState();
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);
    const nav=useNavigation()

    const [filterVisible, setFilterVisible] = useState(false);
    const [filters, setFilters] = useState({
        location: "",
        departure: "",
        min_price: "",
        max_price: "",
    })
    const countFilter = Object.values(filters).filter(value=>value!=="").length

    const [sortVisible, setSortVisible] = useState(false)
    const [ordering, setOrdering] = useState("")
    const sortOptions = [
        { label: "Mặc định", value: "" },
        { label: "Giá thấp đến cao", value: "price,id" },
        { label: "Giá cao đến thấp", value: "-price,id" },
        { label: "Đánh giá cao nhất", value: "-avg_rating,id" },
    ]
    const selectedSort = sortOptions.find(item=>item.value===ordering)
    const [compareServices, setCompareServices] = useState([])
    const toggleCompare = service => {
        const selected = compareServices.some(item => item.id === service.id);
        if (selected) {
            setCompareServices(prev =>prev.filter(item => item.id !== service.id));
            return;
        }
        if (compareServices.length >= 2){
            Alert.alert("So sánh", "Chỉ được chọn tối đa 2 dịch vụ.");
            return;
        }
        if (compareServices.length>0 && compareServices[0].category !== service.category){
            Alert.alert("So sánh", "Vui lòng chọn hai dịch vụ cùng danh mục.");
            return;
        }
        setCompareServices(prev => [...prev, service]);
    };

    const loadCategories=()=>{
        return Apis.get(API_ENDPOINTS.categories)
        .then(res=>setCategories(res.data))
        .catch(err=>{console.error(err)});
    }

    const loadServices = async ()=>{
        try {
            setLoading(true);
            let url = `${API_ENDPOINTS.services}?page=${page}`;
            if (q)
                url += `&q=${q}`;
            if (cateId !== null)
                url += `&category_id=${cateId}`;
            if (filters.location!=="")
                url += `&location=${filters.location}`;
            if (filters.departure!=="")
                url += `&departure=${filters.departure}`;
            if (filters.min_price !== "")
                url += `&min_price=${filters.min_price}`;
            if (filters.max_price !== "")
                url += `&max_price=${filters.max_price}`;
            if (ordering!=="")
                url += `&ordering=${ordering}`;
            console.info(url)
            const res = await Apis.get(url);
            setHasNext(res.data.next !== null);
            setServices(prev =>
                page === 1 ? res.data.results : [...prev, ...res.data.results]
            );
        } catch (ex){
            console.error(ex);
        } finally {
            setLoading(false);
        }
    }

    useEffect(()=>{
        loadCategories();
    },[]);

    useEffect(()=>{
        setLoading(true);
        let timer = setTimeout(()=>{
            loadServices();
        },500);

        return () => clearTimeout(timer);
    },[q, cateId, page,filters, ordering]);

    useEffect(()=>{
        setPage(1)
    },[q,cateId])

    const loadMore= ()=>{
        if (!loading && hasNext){
            setPage(prev => prev + 1);
        }
    }

    return (
        <View style={Styles.container}>
            <Searchbar placeholder="Tìm kiểm tên dịch vụ ..." onChangeText={text=>{setQ(text)}} value={q} />
            <ScrollView horizontal 
                showsHorizontalScrollIndicator={false} 
                style={{ flexGrow: 0, flexShrink: 0 }}
                >
                <Chip 
                    style={Styles.margin}
                    selected={cateId===null}
                    onPress={()=>(setCateId(null),setCompareServices([]))}>Tất cả
                </Chip>
                {categories.map(c=>(
                    <Chip 
                        key={c.id} 
                        style={Styles.margin} 
                        selected={cateId===c.id} 
                        onPress={()=>{setCateId(c.id),setCompareServices([])}} >{c.name}
                    </Chip>
                ))}
            </ScrollView>
            <View style={Styles.serviceToolbar}>
                <Button
                    icon="filter-variant"
                    mode="outlined"
                    style={Styles.serviceToolbarFilter}
                    contentStyle={Styles.serviceToolbarButtonContent}
                    onPress={() => (setFilterVisible(true))}
                >
                    Lọc ({countFilter})
                </Button>
                <View style={Styles.serviceToolbarSort}>
                    <Menu
                        visible={sortVisible}
                        onDismiss={() => setSortVisible(false)}
                        anchorPosition="bottom"
                        contentStyle={Styles.serviceToolbarMenu}
                        anchor={
                            <Button
                                icon="sort"
                                mode="outlined"
                                style={Styles.serviceToolbarButton}
                                contentStyle={Styles.serviceToolbarButtonContent}
                                onPress={() => {setSortVisible(true),setPage(1)}}
                            >
                                {ordering ? selectedSort.label : "Sắp xếp"}
                            </Button>
                        }
                    >
                        {sortOptions.map(option => (
                            <Menu.Item
                                key={option.value || "default"}
                                title={option.label}
                                trailingIcon={
                                    ordering === option.value ? "check" : undefined
                                }
                                onPress={() => {
                                    setPage(1);
                                    setOrdering(option.value);
                                    setSortVisible(false);
                                }}
                            />
                        ))}
                    </Menu>
                </View>
            </View>

            <ServiceFilterModal
                visible={filterVisible}
                filters={filters}
                onClose={() => setFilterVisible(false)}
                onApply={values => {
                    setPage(1);
                    setFilters(values);
                    setFilterVisible(false);
                    setCompareServices([])
                }}
            />
            <FlatList
                style={{paddingHorizontal:10}}
                extraData={compareServices}
                ListHeaderComponent={loading&&<MyIndicator size={36} style={{paddingVertical:24}}/>}
                ListFooterComponent={loading&&page>1?<MyIndicator size={28} style={{paddingVertical:20}}/>:null} 
                ListEmptyComponent={!loading?(<EmptyState message="Không có dịch vụ phù hợp"/>):null}
                onEndReached={loadMore} 
                data={services}
                renderItem={({item})=><ServiceItem 
                                            service={item} 
                                            selected={compareServices.some(s => s.id === item.id)}
                                            onToggleCompare={() => toggleCompare(item)}
                                            onPress={()=>{nav.navigate("serviceDetail",{serviceId:item.id})}} />}
            />
            {compareServices.length > 0 && (
                <View style={Styles.compareBar}>
                    <Text style={Styles.compareBarLabel}>Đã chọn {compareServices.length}/2</Text>
                    <View style={Styles.compareBarActions}>
                        <Button
                            mode="text"
                            onPress={() => setCompareServices([])}
                        >
                            Hủy
                        </Button>
                        <Button
                            mode="contained"
                            disabled={compareServices.length !== 2}
                            style={Styles.compareBarButton}
                            onPress={()=>nav.navigate("compareService",{compareServices:compareServices})}
                        >
                            So sánh
                        </Button>
                    </View>
                </View>
            )}
        </View>
    )
}
export default Home