'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { QUERY_KEYS } from '@/constants';
import { useDomainMutation } from '@/hooks/queries/useDomainMutation';
import {
  useCreateProductMutation,
  useMyStoreQuery,
  useRegisterStoreMutation,
} from '@/hooks/queries/useEventStoreQueries';
import { useGamesQuery } from '@/hooks/queries/useVenueBookingQueries';
import { toEnglishDigits } from '@/lib/utils';
import { storeService } from '@/services';
import { useWorkspaceStore } from '@/stores';
import type {
  DigitalProductCategoryEnum,
  ProductStatusEnum,
  ProductTypeEnum,
  StoreCategoryEnum,
} from '@/types';

export function useSellerOverviewPage() {
  const queryClient = useQueryClient();
  const setHasStoreOwnership = useWorkspaceStore((s) => s.setHasStoreOwnership);
  const setActiveStoreId = useWorkspaceStore((s) => s.setActiveStoreId);

  const myStoreQuery = useMyStoreQuery(true);
  const store = myStoreQuery.data ?? null;

  useEffect(() => {
    if (store?.id) {
      setHasStoreOwnership(true);
      setActiveStoreId(store.id);
    }
  }, [setActiveStoreId, setHasStoreOwnership, store?.id]);

  const productsQuery = useQuery({
    queryKey: ['stores', store?.id ?? '', 'products'],
    queryFn: () => storeService.getStoreProducts(store!.id, { page: 0, size: 30 }),
    enabled: Boolean(store?.id),
  });
  const gamesQuery = useGamesQuery();

  // Register Store Form (S01)
  const [storeName, setStoreName] = useState('');
  const [storeCategory, setStoreCategory] = useState<StoreCategoryEnum>('HYBRID');
  const [storeDescription, setStoreDescription] = useState('');
  const [storePhone, setStorePhone] = useState('');
  const [storeAddress, setStoreAddress] = useState('');

  // Create Product Form (S02)
  const [prodTitle, setProdTitle] = useState('');
  const [prodType, setProdType] = useState<ProductTypeEnum>('DIGITAL_IN_GAME');
  const [digitalCategory, setDigitalCategory] =
    useState<DigitalProductCategoryEnum>('IN_GAME_CURRENCY');
  const [prodGameId, setProdGameId] = useState('');
  const [prodPriceToman, setProdPriceToman] = useState('250000');
  const [prodDiscountToman, setProdDiscountToman] = useState('');
  const [prodStock, setProdStock] = useState('10');
  const [prodRequirements, setProdRequirements] = useState('');
  const [allowShipping, setAllowShipping] = useState(true);
  const [allowVenuePickup, setAllowVenuePickup] = useState(false);

  // Update Store & Inline Product Edit State
  const [editStoreName, setEditStoreName] = useState('');
  const [editStorePhone, setEditStorePhone] = useState('');
  const [editStoreAddress, setEditStoreAddress] = useState('');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editProductPriceToman, setEditProductPriceToman] = useState('');
  const [editProductStock, setEditProductStock] = useState('');

  const registerStoreMutation = useRegisterStoreMutation();
  const createProductMutation = useCreateProductMutation();

  const updateStoreMutation = useDomainMutation({
    mutationFn: () =>
      storeService.updateMyStore({
        name: editStoreName.trim() || undefined,
        phone: editStorePhone.trim() ? toEnglishDigits(editStorePhone.trim()) : undefined,
        address: editStoreAddress.trim() || undefined,
      }),
    successMessage: 'مشخصات فروشگاه به‌روزرسانی شد.',
    onSuccess: () => {
      setEditStoreName('');
      setEditStorePhone('');
      setEditStoreAddress('');
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MY_STORE });
    },
  });

  const updateProductMutation = useDomainMutation({
    mutationFn: ({
      productId,
      status,
      priceIrr,
      stockQuantity,
    }: {
      productId: string;
      status?: ProductStatusEnum;
      priceIrr?: number;
      stockQuantity?: number;
    }) =>
      storeService.updateProduct(productId, {
        status,
        priceIrr,
        stockQuantity,
      }),
    successMessage: 'اطلاعات محصول به‌روزرسانی شد.',
    onSuccess: () => {
      setEditingProductId(null);
      setEditProductPriceToman('');
      setEditProductStock('');
      void queryClient.invalidateQueries({ queryKey: ['stores', store?.id ?? '', 'products'] });
    },
  });

  const archiveProductMutation = useDomainMutation({
    mutationFn: (productId: string) => storeService.archiveProduct(productId),
    successMessage: 'محصول بایگانی شد.',
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['stores', store?.id ?? '', 'products'] });
    },
  });

  const prodPriceIrrPreview = useMemo(() => {
    const num = Number(toEnglishDigits(prodPriceToman));
    return Number.isFinite(num) && num > 0 ? Math.round(num * 10) : 0;
  }, [prodPriceToman]);

  const handleRegisterStore = useCallback(async () => {
    if (!storeName.trim()) return;
    await registerStoreMutation.mutateAsync({
      name: storeName.trim(),
      storeCategory,
      description: storeDescription.trim() || undefined,
      phone: storePhone.trim() ? toEnglishDigits(storePhone.trim()) : undefined,
      address: storeAddress.trim() || undefined,
    });
    setStoreName('');
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MY_STORE });
  }, [
    queryClient,
    registerStoreMutation,
    storeAddress,
    storeCategory,
    storeDescription,
    storeName,
    storePhone,
  ]);

  const handleCreateProduct = useCallback(async () => {
    if (!prodTitle.trim() || prodPriceIrrPreview <= 0) return;
    const discVal = Number(toEnglishDigits(prodDiscountToman));
    await createProductMutation.mutateAsync({
      title: prodTitle.trim(),
      productType: prodType,
      digitalCategory: prodType === 'DIGITAL_IN_GAME' ? digitalCategory : undefined,
      gameId: prodGameId || undefined,
      priceIrr: prodPriceIrrPreview,
      discountPriceIrr: Number.isFinite(discVal) && discVal > 0 ? Math.round(discVal * 10) : undefined,
      stockQuantity: Math.max(0, Number(toEnglishDigits(prodStock)) || 1),
      digitalBuyerRequirements: prodRequirements.trim() || undefined,
      allowShipping: prodType === 'PHYSICAL_GEAR' ? allowShipping : undefined,
      allowVenuePickup: prodType === 'PHYSICAL_GEAR' ? allowVenuePickup : undefined,
    });
    setProdTitle('');
    setProdDiscountToman('');
    setProdRequirements('');
    void queryClient.invalidateQueries({ queryKey: ['stores', store?.id ?? '', 'products'] });
  }, [
    allowShipping,
    allowVenuePickup,
    createProductMutation,
    digitalCategory,
    prodDiscountToman,
    prodGameId,
    prodPriceIrrPreview,
    prodRequirements,
    prodStock,
    prodTitle,
    prodType,
    queryClient,
    store?.id,
  ]);

  return {
    store,
    products: productsQuery.data?.content ?? [],
    games: gamesQuery.data ?? [],
    isLoading: myStoreQuery.isLoading,
    storeName,
    setStoreName,
    storeCategory,
    setStoreCategory,
    storeDescription,
    setStoreDescription,
    storePhone,
    setStorePhone,
    storeAddress,
    setStoreAddress,
    registerPending: registerStoreMutation.isPending,
    handleRegisterStore,
    prodTitle,
    setProdTitle,
    prodType,
    setProdType,
    digitalCategory,
    setDigitalCategory,
    prodGameId,
    setProdGameId,
    prodPriceToman,
    setProdPriceToman,
    prodPriceIrrPreview,
    prodDiscountToman,
    setProdDiscountToman,
    prodStock,
    setProdStock,
    prodRequirements,
    setProdRequirements,
    allowShipping,
    setAllowShipping,
    allowVenuePickup,
    setAllowVenuePickup,
    createProductPending: createProductMutation.isPending,
    handleCreateProduct,
    handleToggleProductStatus: (productId: string, status: ProductStatusEnum) =>
      updateProductMutation.mutate({ productId, status }),
    handleArchiveProduct: (productId: string) => archiveProductMutation.mutate(productId),
    editStoreName,
    setEditStoreName,
    editStorePhone,
    setEditStorePhone,
    editStoreAddress,
    setEditStoreAddress,
    updateStorePending: updateStoreMutation.isPending,
    handleUpdateStore: () => updateStoreMutation.mutate(),
    editingProductId,
    setEditingProductId,
    editProductPriceToman,
    setEditProductPriceToman,
    editProductStock,
    setEditProductStock,
    handleSaveProductEdit: () => {
      if (!editingProductId) return;
      const priceT = Number(toEnglishDigits(editProductPriceToman));
      const stockN = Number(toEnglishDigits(editProductStock));
      updateProductMutation.mutate({
        productId: editingProductId,
        priceIrr: Number.isFinite(priceT) && priceT > 0 ? Math.round(priceT * 10) : undefined,
        stockQuantity: Number.isFinite(stockN) && stockN >= 0 ? stockN : undefined,
      });
    },
  };
}

