"use client"

import { useState, useEffect } from "react"
import { useSelector } from "react-redux"
import type { RootState } from "../store/store"
import { API_CONFIG } from "../constants/config"

interface CategoryResponse {
  [categoryName: string]: Array<{
    [subcategoryName: string]: string
  }>
}

interface Subcategory {
  id: string
  name: string
  image: string
}

interface Category {
  id: string
  name: string
  subcategories: Subcategory[]
}

export function useCategories(gender?: "MAN" | "WOMAN" | "") {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const { isAuthenticated, token } = useSelector((state: RootState) => state.auth)

  const fetchCategories = async () => {
    try {
      setLoading(true)
      setError(null)

      const headers: HeadersInit = {
        "Content-Type": "application/json",
      }

      if (isAuthenticated && token) {
        headers["Authorization"] = `${token}`
      }

      const url = new URL(`${API_CONFIG.BACKEND_URL}/products/categories`)
      if (gender) {
        url.searchParams.append("gender", gender)
      }

      const response = await fetch(url.toString(), {
        method: "GET",
        headers,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Failed to fetch categories: ${response.status}`)
      }

      const data: CategoryResponse = await response.json()

      const transformedCategories: Category[] = Object.entries(data).map(([categoryName, subcategoriesArray]) => {
        const subcategories: Subcategory[] = subcategoriesArray.map((subcat, index) => {
          const [name, image] = Object.entries(subcat)[0]
          return {
            id: `${categoryName.toLowerCase()}-${name.toLowerCase().replace(/\s+/g, "-")}-${index}`,
            name,
            image,
          }
        })

        return {
          id: categoryName.toLowerCase().replace(/\s+/g, "-"),
          name: categoryName,
          subcategories,
        }
      })

      setCategories(transformedCategories)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch categories")
      console.error("Categories fetch error:", err)

      // Fallback data
      setCategories([
        {
          id: "topwear",
          name: "Topwear",
          subcategories: [
            {
              id: "tshirt",
              name: "T-Shirts",
              image: "/placeholder.svg?height=100&width=100",
            },
            {
              id: "shirts",
              name: "Shirts",
              image: "/placeholder.svg?height=100&width=100",
            },
            {
              id: "hoodies",
              name: "Hoodies",
              image: "/placeholder.svg?height=100&width=100",
            },
          ],
        },
        {
          id: "bottomwear",
          name: "Bottomwear",
          subcategories: [
            {
              id: "jeans",
              name: "Jeans",
              image: "/placeholder.svg?height=100&width=100",
            },
            {
              id: "trousers",
              name: "Trousers",
              image: "/placeholder.svg?height=100&width=100",
            },
            {
              id: "joggers",
              name: "Joggers",
              image: "/placeholder.svg?height=100&width=100",
            },
          ],
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [gender, isAuthenticated, token])

  return { categories, loading, error, refetch: () => fetchCategories() }
}
