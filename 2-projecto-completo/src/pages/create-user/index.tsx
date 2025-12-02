import {useForm} from "../../hooks/useForm.ts";
import {email, matchField, minLength, required} from "../../domain/validators/rules.ts";

export const CreateUserPage: React.FC = () => {
    const {values, errors, touched, handleChange, handleBlur, submit, isSubmitting} = useForm({
        intialValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: ""
        },
        validators: {
            name: [required("El nombre es obligatorio")],
            email: [required("El email es obligatorio"), email("El email es inválido")],
            password: [required("La contraseña es obligatoria"), minLength(6, "La contraseña debe tener al menos 6 caracteres")],
            confirmPasssword:[required("La contraseña de confirmación es obligatoria"), matchField("password", "La contraseña y la confirmación no coinciden")]
        }, onSubmit: async (values) => {
            console.log(values);
        }
    })
    return (
        <form onSubmit={} noValidate>
            <Input name = "name" label="Nombre" value={values.name} onChange={handleChange} onBlur={handleBlur} error = {touched.name}
        </form>
              <
    )
}
