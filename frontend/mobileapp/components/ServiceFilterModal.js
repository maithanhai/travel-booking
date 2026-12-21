import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import Styles from "../styles/Styles";
import { Button, Icon, IconButton, TextInput } from "react-native-paper";

const ServiceFilterModal = ({ visible, onClose, filters, onApply }) => {
    const [draft, setDraft] = useState(filters)

    const openDeparturePicker = () => {
        DateTimePickerAndroid.open({
            value: new Date(),
            mode: "date",
            onChange: (event, selectedDate) => {
                if (event.type !== "set") return;

                DateTimePickerAndroid.open({
                    value: new Date(),
                    mode: "time",
                    is24Hour: true,
                    onChange: (event, selectedTime) => {
                        if (event.type !== "set") return;
                        if (selectedDate&&selectedTime) {
                            const departure = new Date(selectedDate)
                            departure.setHours(
                                selectedTime.getHours(),
                                selectedTime.getMinutes(),
                                0,0
                            )
                            setDraft(prev=>({...prev,departure:departure.toISOString()}))
                        }
                        console.log("Ngày:", selectedDate);
                        console.log("Giờ:", selectedTime);
                    },
                });
            },
        });
    };
    return (
    <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
    >
        <View style={Styles.filterOverlay}>
            <View style={Styles.filterContent}>
                <View style={Styles.filterHeader}>
                    <Text style={Styles.filterTitle}>Tùy chọn bộ lọc</Text>
                    <IconButton icon="close" onPress={onClose} />
                </View>
                <ScrollView keyboardShouldPersistTaps="handled">
                    <View style={Styles.filterGroup}>
                        <Text style={Styles.filterLabel}>Địa điểm</Text>
                        <TextInput
                            mode="outlined"
                            placeholder="Nhập địa điểm"
                            outlineStyle={Styles.filterInputOutline}
                            onChangeText={text=>setDraft(prev=>({...prev,location:text}))}
                            value={draft.location}
                        />
                    </View>
                    <View style={Styles.filterGroup}>
                        <Text style={Styles.filterLabel}>Thời gian</Text>
                        <TouchableOpacity
                            style={Styles.filterDateInput}
                            onPress={openDeparturePicker}
                        >
                            <Text style={Styles.filterPlaceholder}>{
                                        draft.departure
                                        ?new Date(draft.departure).toLocaleString("vi-VN")
                                        :"Chọn ngày và giờ khởi hành"}</Text>
                            <Icon source="calendar-month-outline" size={24} />
                        </TouchableOpacity>
                    </View>

                    <View style={Styles.filterGroup}>
                        <Text style={Styles.filterLabel}>Khoảng giá</Text>
                        <View style={Styles.filterRow}>
                            <TextInput
                                style={Styles.filterPriceInput}
                                mode="outlined"
                                placeholder="Tối thiểu"
                                right={<TextInput.Affix text="₫" />}
                                outlineStyle={Styles.filterInputOutline}
                                onChangeText={min_price=>setDraft(prev=>({...prev,min_price:min_price}))}
                                value={draft.min_price}
                            />
                            <TextInput
                                style={Styles.filterPriceInput}
                                mode="outlined"
                                placeholder="Tối đa"
                                keyboardType="number-pad"
                                right={<TextInput.Affix text="₫" />}
                                outlineStyle={Styles.filterInputOutline}
                                onChangeText={max_price=>setDraft(prev=>({...prev,max_price:max_price}))}
                                value={draft.max_price}
                            />
                        </View>
                    </View>
                </ScrollView>
                <View style={Styles.filterActions}>
                    <Button mode="outlined" style={Styles.filterAction} onPress={()=>setDraft({
                        location: "",
                        departure: "",
                        min_price: "",
                        max_price: "",
                    })}>Đặt lại</Button>
                    <Button mode="contained" style={Styles.filterAction} onPress={()=>onApply(draft)}>Áp dụng</Button>
                </View>
            </View>
        </View>
    </Modal>
    )
}

export default ServiceFilterModal;