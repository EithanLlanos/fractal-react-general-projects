import type {FieldError, FieldValue} from "../domain/types.ts";

type InputProps = {
    name: string;
    label?: string;
    value: FieldValue;
    onChange: (name: string, value: FieldValue) => void;
    onBlur: (name: string) => void;
    error?: FieldError,
    type?: string;
    placeholder?: string;
    id?: string;
}

export const Input: React.FC<InputProps> = ({name, label, value, onChange, onBlur, error, type, placeholder, id}) -> {
    const inputId = id ?? `input-${name}`;
    return (
        <div>
            {label && <label htmlFor={inputId}> {label}</label>}
            <input
                id={{inputId}}
                name={{name}}
                value={{value}}
                onChange={(event) => onChange(name, event.target.value)}
                onBlur={() => onBlur?.(name)}
                type={type}
                placegholder={placeholder}
                aria-invalid={!!error}
                aria-describedby={error ? `${inputId}-error` : undefined}

            />
            {error &&}

        </div>
    )

}
