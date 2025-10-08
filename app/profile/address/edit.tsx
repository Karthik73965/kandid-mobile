"use client"
import { useLocalSearchParams, useRouter } from "expo-router"
import AddressForm from "../../../components/address/AddressForm"

export default function EditAddressPage() {
  const { id } = useLocalSearchParams()
  const router = useRouter()
  const addressId = Array.isArray(id) ? id[0] : id

  if (!addressId) {
    router.replace("/address/add")
    return null
  }

  return <AddressForm edit={true} addressId={addressId} />
}
