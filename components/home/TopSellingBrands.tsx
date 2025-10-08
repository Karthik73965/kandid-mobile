import { View, Text, Image, TouchableOpacity } from "react-native"
import { MoveRight } from "lucide-react-native"

const brands = [
    {
        id: 1,
        name: 'Bewakoof',
        image: 'https://ik.imagekit.io/tryo/cdnasset-bwk-brand-logo.png?tr=w-400',
        discountText: 'Get upto 69% discount on bewakoof',
    },
    {
        id: 2,
        name: 'The Souled Store',
        image: 'https://ik.imagekit.io/tryo/cdnasset-tss-logo-v2.png?tr=w-400',
        discountText: 'Get upto 69% discount on Souled Store',
    },
    {
        id: 3,
        name: 'Onemile',
        image: 'https://ik.imagekit.io/tryo/cdnasset-oml-logo-v2.png?tr=w-400',
        discountText: 'Get upto 69% discount on Souled Store',
    },
    {
        id: 4,
        name: 'Keshubaba',
        image: 'https://ik.imagekit.io/tryo/cdnasset-ksb-brand-logo.png?tr=w-400',
        discountText: 'Get upto 69% discount on bewakoof',
    },
];

export default function TopSellingBrands() {
  return (
    <View className="py-5 px-4">
      <Text className="text-white text-2xl font-semibold mb-6">Our Top Brands</Text>
      <View className="flex-row flex-wrap justify-between px-4">
        {brands.map((brand) => (
          <View key={brand.id} className="w-[45%] mb-4 items-center">
            <Image source={{ uri: brand.image }} className="w-32 h-32 rounded-xl" resizeMode="cover" />
            <Text className="text-white text-base font-bold text-center mt-1 w-full">{brand.name}</Text>
          </View>
        ))}
      </View>

      <View className="mt-2 items-center">
        <TouchableOpacity className="bg-[#FFF100] px-6 py-3 rounded-md w-[300px] flex-row items-center justify-center">
          <Text className="text-black font-bold text-lg mr-2">Explore More</Text>
          <MoveRight size={20} color="#000000" />
        </TouchableOpacity>
      </View>
    </View>
  )
}
