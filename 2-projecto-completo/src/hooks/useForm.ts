import React, {useCallback, useReducer} from "react";
import type {
    FieldError,
    FieldValue,
    FormErrors,
    FormValues,
    ValidatorFn,
} from "../domain/types";

type FieldValidators = Record<string, ValidatorFn[]>;

type State = {
    values: FormValues;
    errors: FormErrors;
    touched: Record<string, boolean>;
    isSubmitting: boolean;
    isValid: boolean;
};

type Action =
    | { type: "SET_VALUE"; name: string; value: FieldValue }
    | { type: "SET_ERROR"; name: string; error: FieldError }
    | { type: "SET_TOUCHED"; name: string; touched: boolean }
    | { type: "START_SUBMIT" }
    | { type: "END_SUBMIT" }
    | { type: "RESET"; state: Partial<State> };

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case "SET_VALUE": {
            const values = {...state.values, [action.name]: action.value};
            return {
                ...state,
                values,
            };
        }
        case "SET_ERROR": {
            const errors = {...state.errors, [action.name]: action.error};
            const isValid = Object.values(errors).every((error) => error === null);
            return {
                ...state,
                errors,
                isValid,
            };
        }
        case "SET_TOUCHED": {
            const touched = {...state.touched, [action.name]: action.touched};
            return {
                ...state,
                touched,
            };
        }
        case "START_SUBMIT": {
            return {
                ...state,
                isSubmitting: true,
            };
        }
        case "END_SUBMIT": {
            return {
                ...state,
                isSubmitting: false,
            };
        }
        case "RESET": {
            return {
                ...state,
                ...action.state,
            };
        }
        default:
            return state;
    }
}

export function useForm({
                            initialValues = {},
                            validators = {},
                            onSubmit,
                        }: {
    initialValues?: FormValues;
    validators?: FieldValidators;
    onSubmit: (values: FormValues) => Promise<any> | any;
}) {
    const initialState: State = {
        values: initialValues,
        errors: Object.keys(initialValues).reduce(
            (acc, key) => ({...acc, [key]: null}),
            {} as FormErrors
        ),
        touched: Object.keys(initialValues).reduce(
            (acc, key) => ({...acc, [key]: false}),
            {} as Record<string, boolean>
        ),
        isSubmitting: false,
        isValid: true,
    };

    const [state, dispatch] = useReducer(reducer, initialState);

    const validateField = useCallback(
        async (name: string) => {
            const FieldValidators = validators[name] ?? [];
            for (const validator of FieldValidators) {
                const error = await validator(state.values[name], state.values);
                if (error) {
                    dispatch({type: "SET_ERROR", name, error});
                    return error;
                }
            }
            dispatch({type: "SET_ERROR", name, error: null});
            return null;
        },
        [validators, state.values]
    );

    const validateAll = useCallback(async () => {
        const errors: Record<string, FieldError> = {};
        const names = Object.keys({...state.values, ...validators});
        for (const name of names) {
            const fieldValidators = validators[name] ?? [];
            let error: FieldError = null;
            for (const validator of fieldValidators) {
                const response = await validator(state.values[name], state.values);
                if (response) {
                    error = response;
                    break;
                }
            }
            errors[name] = error;
            dispatch({type: "SET_ERROR", name, error});
        }
        const isValid = Object.values(errors).every((error) => error === null);
        return isValid;
    }, [state.values, validators]);

    const handleChange = useCallback((name: string, value: FieldValue) => {
        dispatch({type: "SET_VALUE", name, value});
    }, []);

    const handleBlur = useCallback(
        (name: string) => {
            dispatch({type: "SET_TOUCHED", name, touched: true});
            validateField(name);
        },
        [validateField]
    );

    const submit = useCallback(
        async (event?: React.FormEvent) => {
            event?.preventDefault();
            dispatch({type: "START_SUBMIT"});
            try {
                const response = await validateAll();
                if (!response) {
                    dispatch({type: "END_SUBMIT"});
                    return;
                }
                const result = await onSubmit(state.values);
                dispatch({type: "END_SUBMIT"});
                return result;
            } catch (error) {
                dispatch({type: "END_SUBMIT"});
                return error;
            }
        },
        [onSubmit, state.values, validateAll]
    );

    const reset = useCallback(
        (nextValues?: FormValues) => {
            dispatch({
                type: "RESET",
                state: {
                    values: nextValues ?? initialValues,
                    errors: Object.keys(nextValues ?? initialValues).reduce(
                        (acc, key) => ({...acc, [key]: null}),
                        {} as FormErrors
                    ),
                    touched: Object.keys(nextValues ?? initialValues).reduce(
                        (acc, key) => ({...acc, [key]: false}),
                        {} as Record<string, boolean>
                    ),
                    isSubmitting: false,
                    isValid: true,
                },
            });
        },
        [initialValues]
    );

    return {
        values: state.values,
        errors: state.errors,
        touched: state.touched,
        isSubmitting: state.isSubmitting,
        isValid: state.isValid,
        validateField,
        validateAll,
        handleChange,
        handleBlur,
        submit,
        reset,
    };
}
