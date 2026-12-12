'use client';

import { parseDateTime } from '@internationalized/date';
import { useController, useFormContext } from 'react-hook-form';
import { DatePicker } from '@/components/common/date-picker';

/** O formulário mantém horários locais; a conversão para UTC ocorre ao enviar. */
export function PublicationDateTimeField({ name, label, disabled = false }: { name: string; label: string; disabled?: boolean }) {
    const { control } = useFormContext();
    const { field, fieldState } = useController({ control, name });
    let value = null;
    try { if (field.value) value = parseDateTime(field.value); } catch { /* A validação informa o erro do formulário. */ }
    return <DatePicker name={name} label={label} granularity="minute" value={value} isDisabled={disabled} isInvalid={!!fieldState.error} errorMessage={fieldState.error?.message} onBlur={field.onBlur} onChange={next => field.onChange(next?.toString() ?? '')} />;
}
