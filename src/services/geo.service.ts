import { apiGetList } from './api-client';
import type {
  CityResponse,
  DistrictResponse,
  MetroStationResponse,
  ProvinceResponse,
} from '@/types';

export const geoService = {
  getProvinces: () =>
    apiGetList<ProvinceResponse>('/geo/provinces', { allowAnonymousFallback: true }),

  getCitiesByProvince: (provinceId: string) =>
    apiGetList<CityResponse>(`/geo/provinces/${provinceId}/cities`, {
      allowAnonymousFallback: true,
    }),

  getDistrictsByCity: (cityId: string) =>
    apiGetList<DistrictResponse>(`/geo/cities/${cityId}/districts`, {
      allowAnonymousFallback: true,
    }),

  getMetroStationsByCity: (cityId: string) =>
    apiGetList<MetroStationResponse>(`/geo/cities/${cityId}/metro-stations`, {
      allowAnonymousFallback: true,
    }),
};

