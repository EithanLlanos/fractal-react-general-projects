import {type ValidatorFn} from "../types";

export const required =
    (message = "Este campo es requerido"): ValidatorFn =>
        (value) => {
            if (value === null || value === undefined || value === "") {
                return message;
            }
            return null;
        };

export const minLength =
    (
        min: number,
        message = `Debe tener al menos ${min} caracteres`
    ): ValidatorFn =>
        (value) =>
            typeof value === "string" && value.length < min
                ? message ?? `Debe tener al menos ${min} caracteres`
                : null;

export const email =
    (message = "Debe ser un correo electrónico válido"): ValidatorFn =>
        (value) => {
            if (
                typeof value !== "string" ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
            ) {
                return message;
            }
            return null;
        };

export const matchField =
    (otherField: string, message = "Los valores no coinciden"): ValidatorFn =>
        (value, values = {}) => {
            if (value !== values?.[otherField]) {
                return message;
            }
            return null;
        };
