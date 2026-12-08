'use client';

import { useCallback, useMemo, useState } from 'react';

import {
  useMyStoreOrdersQuery,
  useProductsQuery,
  useStoresQuery,
} from '@/hooks/queries/useEventStoreQueries';
import { useAuthSessionStore } from '@/stores/auth-session';
import type {
  PagedResponse,
  ProductSummaryResponse,
  ProductTypeEnum,
  StoreSummaryResponse,
} from '@/types';

export function useShopPage(options?: {
  initialProducts?: PagedResponse<ProductSummaryResponse> | null;
  initialStores?: PagedResponse<StoreSummaryResponse> | null;
}) {
  const initialProducts = options?.initialProducts;
  const initialStores = options?.initialStores;
  const isAuthenticated = useAuthSessionStore((s) => Boolean(s.accessToken));
  const [search, setSearch] = useState('');
  const [productType, setProductType] = useState<ProductTypeEnum | 'ALL'>('ALL');
  const [selectedStoreId, setSelectedStoreId] = useState<string>('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [discountedOnly, setDiscountedOnly] = useState(false);
  const [page, setPage] = useState(0);

  const storesQuery = useStoresQuery({ page: 0, size: 10 });
  const productsQuery = useProductsQuery({
    page,
    size: 12,
    query: search.trim() || undefined,
    productType: productType === 'ALL' ? undefined : productType,
    storeId: selectedStoreId || undefined,
    inStockOnly: inStockOnly || undefined,
    discountedOnly: discountedOnly || undefined,
  });

  const myOrdersQuery = useMyStoreOrdersQuery({ page: 0, size: 5 }, isAuthenticated);

  const stores = useMemo(() => {
    const fetched = storesQuery.data?.content;
    if (fetched && fetched.length > 0) return fetched;
    return initialStores?.content ?? fetched ?? [];
  }, [initialStores, storesQuery.data]);

  const products = useMemo(() => {
    const fetched = productsQuery.data?.content;
    if (fetched && fetched.length > 0) return fetched;
    if (
      !search.trim() &&
      productType === 'ALL' &&
      !selectedStoreId &&
      !inStockOnly &&
      !discountedOnly &&
      page === 0 &&
      initialProducts?.content
    ) {
      return initialProducts.content;
    }
    return fetched ?? [];
  }, [
    discountedOnly,
    inStockOnly,
    initialProducts,
    page,
    productType,
    productsQuery.data,
    search,
    selectedStoreId,
  ]);

  const totalPages = productsQuery.data?.totalPages ?? options?.initialProducts?.totalPages ?? 1;

  const activeEscrowCount = useMemo(
    () =>
      (myOrdersQuery.data?.content ?? []).filter(
        (order) =>
          order.status === 'PAID' ||
          order.status === 'PROCESSING' ||
          order.status === 'DELIVERED' ||
          order.status === 'DISPUTED',
      ).length,
    [myOrdersQuery.data],
  );

  const resetFilters = useCallback(() => {
    setSearch('');
    setProductType('ALL');
    setSelectedStoreId('');
    setInStockOnly(false);
    setDiscountedOnly(false);
    setPage(0);
  }, []);

  return {
    isAuthenticated,
    search,
    setSearch: (v: string) => {
      setSearch(v);
      setPage(0);
    },
    productType,
    setProductType: (v: ProductTypeEnum | 'ALL') => {
      setProductType(v);
      setPage(0);
    },
    selectedStoreId,
    setSelectedStoreId: (v: string) => {
      setSelectedStoreId(v);
      setPage(0);
    },
    inStockOnly,
    setInStockOnly: (v: boolean) => {
      setInStockOnly(v);
      setPage(0);
    },
    discountedOnly,
    setDiscountedOnly: (v: boolean) => {
      setDiscountedOnly(v);
      setPage(0);
    },
    page,
    setPage,
    totalPages,
    stores,
    products,
    activeEscrowCount,
    isLoading: productsQuery.isLoading && !options?.initialProducts,
    resetFilters,
  };
}

