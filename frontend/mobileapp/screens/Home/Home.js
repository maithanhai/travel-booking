import { useEffect, useState } from "react"
import { FlatList, Image, Pressable, Text, TouchableOpacity, View } from "react-native"
import { Chip, List, Searchbar } from "react-native-paper";
import Styles from "../../styles/Styles";
import Apis, { API_ENDPOINTS } from "../../configs/Apis";
import MyIndicator from "../../components/MyIndicator";
import ServiceItem from "../../components/ServiceItem";

const Home = () =>{
    const [categories, setCategories] = useState([]);
    const [services, setServices] = useState([]);
    const [cateId, setCateId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [q, setQ] = useState();
    const [page, setPage] = useState(1);
    const [hasNext, setHasNext] = useState(false);

    const loadCategories=()=>{
        return Apis.get(API_ENDPOINTS.categories)
        .then(res=>{
            setCategories(res.data);
        })
        .catch(err=>{console.error(err)});
    }

    const loadServices = async ()=>{
        try {
            setLoading(true);
            const res = await Apis.get(API_ENDPOINTS.services, {
                params: {
                    page,
                    q,
                    category_id: cateId,
                },
            });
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
        },1000);

        return () => clearTimeout(timer);
    },[q, cateId, page]);

    const loadMore= ()=>{
        if (!loading && hasNext){
            setPage(prev => prev + 1);
        }
    }

    return (
        <View style={Styles.container}>
            <Searchbar placeholder="Tìm kiểm tên dịch vụ ..." onChangeText={text=>{setPage(1); setQ(text)}} value={q} />
            <View style={Styles.row}>
                <TouchableOpacity onPress={()=>{setPage(1); setCateId(null)}}>
                    <Chip style={Styles.margin} selected={cateId===null}>Tất cả</Chip>
                </TouchableOpacity>
                {categories.map(c=>(
                    <TouchableOpacity key={c.id} onPress={()=>{setPage(1); setCateId(c.id)}}>
                        <Chip style={Styles.margin}selected={cateId===c.id}>{c.name}</Chip>
                    </TouchableOpacity>
                ))}
            </View>
            {loading && page === 1 && <MyIndicator />}
            <FlatList style={Styles.padding} ListFooterComponent={loading&&page>1?<MyIndicator/>:null} 
                onEndReached={loadMore} 
                data={services}
                renderItem={({item})=><ServiceItem service={item} onPress={()=>{}} />}
            />
        </View>
    )
}
export default Home