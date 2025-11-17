'use client';

import { Badge } from '@/components/ui/badge';
import type { Client } from '@/lib/types';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface ClientCompletionBadgeProps {
  client: Client;
  showPercentage?: boolean;
}

export function ClientCompletionBadge({
  client,
  showPercentage = false,
}: ClientCompletionBadgeProps) {
  // حساب نسبة اكتمال البيانات
  const calculateCompletion = (): number => {
    let completed = 0;
    let total = 0;

    // البيانات الأساسية (4 حقول)
    total += 4;
    if (client.name) completed++;
    if (client.phone) completed++;
    if (client.business_name) completed++;
    if (client.business_field) completed++;

    // البيانات المهمة (إذا كانت موجودة)
    if (client.important_data) {
      const data = client.important_data;

      // Basic Info (7 حقول)
      if (data.basic_info) {
        total += 7;
        if (data.basic_info.email) completed++;
        if (data.basic_info.alternative_phone) completed++;
        if (data.basic_info.national_id) completed++;
        if (data.basic_info.tax_number) completed++;
        if (data.basic_info.commercial_register) completed++;
        if (data.basic_info.address) completed++;
        if (data.basic_info.website) completed++;
      }

      // Business Details (7 حقول)
      if (data.business_details) {
        total += 7;
        if (data.business_details.legal_entity_type) completed++;
        if (data.business_details.establishment_date) completed++;
        if (data.business_details.number_of_employees) completed++;
        if (data.business_details.annual_revenue) completed++;
        if (data.business_details.business_description) completed++;
        if (data.business_details.target_market) completed++;
        if (data.business_details.main_competitors) completed++;
      }

      // Marketing Info (5 حقول)
      if (data.marketing_info) {
        total += 5;
        if (data.marketing_info.current_marketing_channels?.length) completed++;
        if (data.marketing_info.marketing_budget) completed++;
        if (data.marketing_info.marketing_goals) completed++;
        if (data.marketing_info.previous_campaigns) completed++;
        if (data.marketing_info.target_audience) completed++;
      }

      // Contact Persons (1 حقل)
      total += 1;
      if (data.contact_persons?.length) completed++;

      // Additional Notes (1 حقل)
      total += 1;
      if (data.additional_notes) completed++;
    }

    const percentage = Math.round((completed / total) * 100);
    return percentage;
  };

  const completionPercentage = calculateCompletion();
  const isComplete = completionPercentage === 100;
  const isPartiallyComplete = completionPercentage >= 50;

  if (isComplete) {
    return (
      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
        <CheckCircle2 className="ml-1 h-3 w-3" />
        {showPercentage ? `اكتمال ${completionPercentage}%` : 'مكتملة'}
      </Badge>
    );
  }

  if (isPartiallyComplete) {
    return (
      <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
        <AlertCircle className="ml-1 h-3 w-3" />
        {showPercentage ? `${completionPercentage}%` : 'بيانات جزئية'}
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
      <AlertCircle className="ml-1 h-3 w-3" />
      {showPercentage ? `${completionPercentage}%` : 'بيانات ناقصة'}
    </Badge>
  );
}
