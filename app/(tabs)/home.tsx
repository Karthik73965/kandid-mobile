"use client";

import { SafeAreaView, View } from "react-native";
import Background from "../../components/ui/Background";
import { useAppSelector } from "../../hooks/hooks";
import { useState } from "react";
import { ScrollView } from "react-native";
import { SearchBar } from "../../components/home/SearchBar";
import ImageSlider from "../../components/home/ImageSlider";
import Gender from "../../components/home/Gender";
import CategoriesSection from "../../components/home/CategoriesSection";
import TopPicks from "../../components/home/TopPicks";
import NewArrivals from "../../components/home/NewArrivals";
import TopSellingBrands from "../../components/home/TopSellingBrands";
import Usp from "../../components/home/Usp";
import FloatingCart from "../../components/home/FloatingCart";
import Header from "../../components/home/HomeHeader";

export default function HomeScreen() {
  const [gender, setGender] = useState<string>("women");
  const genderParam =
    gender === "men" ? "MAN" : gender === "women" ? "WOMAN" : "";

  return (
    <>
    <SafeAreaView className="flex-1 bg-[#171717] text-white pt-3">
      <View className="mt-4"></View>
      <Header/>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <SearchBar />
        <Gender gender={gender} setgender={setGender} />
        <ImageSlider />
        <CategoriesSection gender={genderParam} />
        <TopPicks gender={genderParam} />
        <NewArrivals gender={genderParam} />
        <TopSellingBrands />
        <Usp />
      </ScrollView>
      <FloatingCart />
    </SafeAreaView>
    </>
  );
}
