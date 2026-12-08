'use client';

import { useCallback, useMemo, useState } from 'react';

import {
  useCitiesQuery,
  useDistrictsQuery,
  useProvincesQuery,
} from '@/hooks/queries/useAuthQueries';
import {
  useSubmitPartnerRegistrationMutation,
  useVenueCategoriesQuery,
  useVenuesQuery,
} from '@/hooks/queries/useVenueBookingQueries';
import { resolveErrorMessage, toEnglishDigits } from '@/lib/utils';
import type {
  CreatePartnerRegistrationRequest,
  PartnerRegistrationResponse,
  RegistrationTypeEnum,
  StoreCategoryEnum,
  VenueCategoryEnum,
} from '@/types';

const FALLBACK_VENUE_CATEGORIES: Array<{ code: VenueCategoryEnum; name: string }> = [
  { code: 'GAMING_LOUNGE', name: 'گیم‌نت و سالن بازی' },
  { code: 'ESPORTS_ARENA', name: 'آرنا ورزش‌های الکترونیک' },
  { code: 'SPORTS_COMPLEX', name: 'مجموعه ورزشی (پدل / فوتسال)' },
  { code: 'BILLIARD_CLUB', name: 'باشگاه بیلیارد و اسنوکر' },
  { code: 'BOARD_GAME_CAFE', name: 'کافه بردگیم' },
  { code: 'RECREATION_CENTER', name: 'مرکز تفریحات هیبریدی' },
  { code: 'OTHER', name: 'سایر' },
];

export const STORE_CATEGORY_OPTIONS: Array<{ value: StoreCategoryEnum; label: string }> = [
  { value: 'DIGITAL_GAMING', label: 'گیمینگ دیجیتال، اکانت و گیفت‌کارت' },
  { value: 'SPORTS_GEAR', label: 'تجهیزات و لوازم ورزشی' },
  { value: 'HYBRID', label: 'فروشگاه ترکیبی (دیجیتال و ورزشی)' },
];

/**
 * UC-VEN-01 — فرم یکپارچه ثبت‌نام همکاران (مجموعه بازی/ورزشی و فروشگاه تجهیزات/کالا)
 */
export function useVenueRegisterPage() {
  const [requestType, setRequestTypeState] = useState<RegistrationTypeEnum>('VENUE');
  const [businessName, setBusinessName] = useState('');
  const [applicantName, setApplicantName] = useState('');
  const [applicantMobile, setApplicantMobile] = useState('');
  const [provinceId, setProvinceId] = useState('');
  const [cityId, setCityId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [address, setAddress] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [description, setDescription] = useState('');

  // VENUE-specific fields
  const [venueCategory, setVenueCategory] = useState<VenueCategoryEnum>('GAMING_LOUNGE');
  const [estimatedResourcesCount, setEstimatedResourcesCount] = useState('12');

  // STORE-specific fields
  const [storeCategory, setStoreCategory] = useState<StoreCategoryEnum>('DIGITAL_GAMING');
  const [email, setEmail] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [linkedVenueId, setLinkedVenueId] = useState('');

  const [validationError, setValidationError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<PartnerRegistrationResponse | null>(null);

  const provincesQuery = useProvincesQuery();
  const citiesQuery = useCitiesQuery(provinceId || undefined);
  const districtsQuery = useDistrictsQuery(cityId || undefined);
  const venueCategoriesQuery = useVenueCategoriesQuery();
  const publicVenuesQuery = useVenuesQuery({ page: 0, size: 50 });
  const submitMutation = useSubmitPartnerRegistrationMutation();

  const venueCategoryOptions = useMemo(() => {
    const remote = venueCategoriesQuery.data ?? [];
    if (remote.length === 0) return FALLBACK_VENUE_CATEGORIES;
    return remote.map((c) => ({
      code: c.category as VenueCategoryEnum,
      name: c.displayNameFa || c.category,
    }));
  }, [venueCategoriesQuery.data]);

  const setRequestType = useCallback((nextType: RegistrationTypeEnum) => {
    setRequestTypeState(nextType);
    setValidationError(null);
  }, []);

  const resetForNewSubmission = useCallback(() => {
    setSubmittedRecord(null);
    setValidationError(null);
    setBusinessName('');
    setDescription('');
    setEmail('');
    setWebsiteUrl('');
    setLinkedVenueId('');
  }, []);

  const handleSubmit = useCallback(async () => {
    setValidationError(null);

    const trimmedName = businessName.trim();
    const trimmedApplicant = applicantName.trim();
    const mobileClean = toEnglishDigits(applicantMobile).trim();
    const trimmedAddress = address.trim();

    if (trimmedName.length < 2 || trimmedName.length > 150) {
      setValidationError(
        requestType === 'VENUE'
          ? 'نام مجموعه باید بین ۲ تا ۱۵۰ کاراکتر باشد.'
          : 'نام فروشگاه باید بین ۲ تا ۱۵۰ کاراکتر باشد.',
      );
      return;
    }

    if (!trimmedApplicant || trimmedApplicant.length > 100) {
      setValidationError('نام و نام خانوادگی متقاضی الزامی و حداکثر ۱۰۰ کاراکتر است.');
      return;
    }

    if (!/^09\d{9}$/.test(mobileClean)) {
      setValidationError('شماره موبایل متقاضی باید با ۰۹ شروع شود و ۱۱ رقم باشد.');
      return;
    }

    if (!cityId) {
      setValidationError('انتخاب استان و شهر الزامی است.');
      return;
    }

    if (!trimmedAddress || trimmedAddress.length > 500) {
      setValidationError('نشانی کامل الزامی و حداکثر ۵۰۰ کاراکتر است.');
      return;
    }

    const parsedPhones = toEnglishDigits(phoneInput)
      .split(/[،,\n]+/)
      .map((item) => item.trim())
      .filter(Boolean);
    const phoneNumbers = parsedPhones.length > 0 ? parsedPhones : [mobileClean];

    const trimmedDesc = description.trim();
    if (trimmedDesc.length > 2000) {
      setValidationError('توضیحات نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد.');
      return;
    }

    let payload: CreatePartnerRegistrationRequest;

    if (requestType === 'VENUE') {
      const parsedResources = toEnglishDigits(estimatedResourcesCount).trim();
      const resourcesNum = parsedResources ? Number(parsedResources) : undefined;
      if (resourcesNum !== undefined && (!Number.isInteger(resourcesNum) || resourcesNum < 1)) {
        setValidationError('تعداد تقریبی منابع (دستگاه / میز / زمین) باید عدد صحیح حداقل ۱ باشد.');
        return;
      }

      payload = {
        requestType: 'VENUE',
        businessName: trimmedName,
        applicantName: trimmedApplicant,
        applicantMobile: mobileClean,
        cityId,
        districtId: districtId || undefined,
        address: trimmedAddress,
        phoneNumbers,
        description: trimmedDesc || undefined,
        venueCategory,
        estimatedResourcesCount: resourcesNum,
      };
    } else {
      const trimmedEmail = email.trim();
      if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        setValidationError('فرمت ایمیل فروشگاه معتبر نیست.');
        return;
      }

      const trimmedWebsite = websiteUrl.trim();
      if (trimmedWebsite && !/^https?:\/\/.+/i.test(trimmedWebsite)) {
        setValidationError('آدرس وب‌سایت باید با http:// یا https:// شروع شود.');
        return;
      }

      payload = {
        requestType: 'STORE',
        businessName: trimmedName,
        applicantName: trimmedApplicant,
        applicantMobile: mobileClean,
        cityId,
        districtId: districtId || undefined,
        address: trimmedAddress,
        phoneNumbers,
        description: trimmedDesc || undefined,
        storeCategory,
        email: trimmedEmail || undefined,
        websiteUrl: trimmedWebsite || undefined,
        linkedVenueId: linkedVenueId.trim() || undefined,
      };
    }

    try {
      const res = await submitMutation.mutateAsync(payload);
      setSubmittedRecord(res);
    } catch (err) {
      setValidationError(resolveErrorMessage(err));
    }
  }, [
    address,
    applicantMobile,
    applicantName,
    businessName,
    cityId,
    description,
    districtId,
    email,
    estimatedResourcesCount,
    linkedVenueId,
    phoneInput,
    requestType,
    storeCategory,
    submitMutation,
    venueCategory,
    websiteUrl,
  ]);

  return {
    requestType,
    setRequestType,
    businessName,
    setBusinessName,
    applicantName,
    setApplicantName,
    applicantMobile,
    setApplicantMobile,
    provinceId,
    setProvinceId: (id: string) => {
      setProvinceId(id);
      setCityId('');
      setDistrictId('');
    },
    cityId,
    setCityId: (id: string) => {
      setCityId(id);
      setDistrictId('');
    },
    districtId,
    setDistrictId,
    address,
    setAddress,
    phoneInput,
    setPhoneInput,
    description,
    setDescription,
    // Venue specific
    venueCategory,
    setVenueCategory,
    venueCategoryOptions,
    estimatedResourcesCount,
    setEstimatedResourcesCount,
    // Store specific
    storeCategory,
    setStoreCategory,
    storeCategoryOptions: STORE_CATEGORY_OPTIONS,
    email,
    setEmail,
    websiteUrl,
    setWebsiteUrl,
    linkedVenueId,
    setLinkedVenueId,
    linkedVenueOptions: publicVenuesQuery.data?.content ?? [],
    // Geo lists
    provinces: provincesQuery.data ?? [],
    cities: citiesQuery.data ?? [],
    districts: districtsQuery.data ?? [],
    // Status & submit
    validationError,
    submittedRecord,
    resetForNewSubmission,
    isPending: submitMutation.isPending,
    handleSubmit,
  };
}
