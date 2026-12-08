import {
  apiDelete,
  apiGet,
  apiGetPaged,
  apiPatch,
  apiPost,
  apiPut,
  safePublicPagedGet,
} from './api-client';
import type {
  CreateProductRequest,
  CreateStoreContractVersionRequest,
  CreateStoreOrderRequest,
  CreateStoreRequest,
  DisputeOrderRequest,
  FulfillOrderRequest,
  PageableParams,
  ProductFilter,
  ProductResponse,
  ProductSummaryResponse,
  StoreContractResponse,
  StoreContractVersionResponse,
  StoreFilter,
  StoreLedgerResponse,
  StoreOrderFilter,
  StoreOrderResponse,
  StoreResolveDisputeRequest,
  StoreResponse,
  StoreSummaryResponse,
  UpdateProductRequest,
  UpdateStoreRequest,
} from '@/types';

export const storeService = {
  // Public Marketplace Discovery
  listStores: (params?: StoreFilter & PageableParams) =>
    safePublicPagedGet<StoreSummaryResponse>('/stores', { params }),

  getStoreBySlug: (slug: string) =>
    apiGet<StoreResponse>(`/stores/${encodeURIComponent(slug)}`, { allowAnonymousFallback: true }),

  getStoreProducts: (storeId: string, params?: ProductFilter & PageableParams) =>
    safePublicPagedGet<ProductSummaryResponse>(`/stores/${storeId}/products`, { params }),

  listProducts: (params?: ProductFilter & PageableParams) =>
    safePublicPagedGet<ProductSummaryResponse>('/products', { params }),

  getProductBySlug: (slug: string) =>
    apiGet<ProductResponse>(`/products/${encodeURIComponent(slug)}`, {
      allowAnonymousFallback: true,
    }),

  // Buyer Escrow Orders
  createOrder: (payload: CreateStoreOrderRequest) =>
    apiPost<StoreOrderResponse, CreateStoreOrderRequest>('/store/orders', payload),

  payOrder: (orderId: string) => apiPost<StoreOrderResponse>(`/store/orders/${orderId}/pay`),

  getMyOrders: (params?: PageableParams) =>
    apiGetPaged<StoreOrderResponse>('/store/orders/my', { params }),

  getOrderById: (orderId: string) => apiGet<StoreOrderResponse>(`/store/orders/${orderId}`),

  confirmOrderDelivery: (orderId: string) =>
    apiPost<StoreOrderResponse>(`/store/orders/${orderId}/confirm`),

  disputeOrder: (orderId: string, payload: DisputeOrderRequest) =>
    apiPost<StoreOrderResponse, DisputeOrderRequest>(`/store/orders/${orderId}/dispute`, payload),

  // Merchant Portal
  registerStore: (payload: CreateStoreRequest) =>
    apiPost<StoreResponse, CreateStoreRequest>('/stores', payload),

  getMyStore: () => apiGet<StoreResponse>('/stores/me'),

  updateMyStore: (payload: UpdateStoreRequest) =>
    apiPut<StoreResponse, UpdateStoreRequest>('/stores/me', payload),

  getMyStoreContract: () => apiGet<StoreContractResponse>('/stores/me/contract'),

  submitStoreContractVersion: (payload: CreateStoreContractVersionRequest) =>
    apiPost<StoreContractVersionResponse, CreateStoreContractVersionRequest>(
      '/stores/me/contract/versions',
      payload,
    ),

  createProduct: (payload: CreateProductRequest) =>
    apiPost<ProductResponse, CreateProductRequest>('/stores/me/products', payload),

  updateProduct: (productId: string, payload: UpdateProductRequest) =>
    apiPut<ProductResponse, UpdateProductRequest>(`/stores/me/products/${productId}`, payload),

  archiveProduct: (productId: string) =>
    apiDelete<ProductResponse>(`/stores/me/products/${productId}`),

  getMerchantOrders: (params?: PageableParams) =>
    apiGetPaged<StoreOrderResponse>('/stores/me/orders', { params }),

  fulfillOrder: (orderId: string, payload: FulfillOrderRequest) =>
    apiPost<StoreOrderResponse, FulfillOrderRequest>(
      `/stores/me/orders/${orderId}/fulfill`,
      payload,
    ),

  getMerchantLedger: () => apiGet<StoreLedgerResponse>('/stores/me/ledger'),

  requestMerchantPayout: (amountIrr: number) =>
    apiPost<StoreLedgerResponse>('/stores/me/ledger/payout', undefined, {
      params: { amount: amountIrr },
    }),

  // Admin Store Governance
  getAdminStores: (params?: StoreFilter & PageableParams) =>
    apiGetPaged<StoreSummaryResponse>('/admin/stores', { params }),

  approveAdminStore: (storeId: string) =>
    apiPatch<StoreResponse>(`/admin/stores/${storeId}/approve`),

  suspendAdminStore: (storeId: string) =>
    apiPatch<StoreResponse>(`/admin/stores/${storeId}/suspend`),

  verifyAdminStoreContractVersion: (versionId: string) =>
    apiPost<StoreContractVersionResponse>(
      `/admin/stores/contracts/versions/${versionId}/verify`,
    ),

  getAdminStoreOrders: (params?: StoreOrderFilter & PageableParams) =>
    apiGetPaged<StoreOrderResponse>('/admin/stores/orders', { params }),

  resolveAdminStoreOrderDispute: (orderId: string, payload: StoreResolveDisputeRequest) =>
    apiPost<StoreOrderResponse, StoreResolveDisputeRequest>(
      `/admin/stores/orders/${orderId}/resolve-dispute`,
      payload,
    ),
};

