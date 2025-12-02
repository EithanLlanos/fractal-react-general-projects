export type FieldValue = string | number | boolean | null;
export type FormValues = Record<string, FieldValue>;

export type FieldError = string | null;
export type FormError = Record<string, FieldError>;

export type ValidatorFn = (
    value: FieldValue,
    values?: FormValues
) => FieldError | Promise<FieldError>
