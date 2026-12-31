import { useMutation } from "@tanstack/react-query";
import { FormSubmissionData } from "@/types/FormSubmissionData";
import { postToWeb3Forms, Web3FormsResponse } from "@/services/web3forms.service";
import { formatPhone } from "@/lib/phone";
import { WEB3FORMS_CONTACT_FORM_ENABLED } from "@/lib/env";
import {
    submitFormToBackend,
    submitFormToBackendPrimary,
    type BackendFormSubmissionResult,
} from "@/services/backendFormSubmission.service";

export type FormSubmissionResult = BackendFormSubmissionResult;

const formSubmission = async (formData: FormSubmissionData): Promise<FormSubmissionResult> => {
    if (WEB3FORMS_CONTACT_FORM_ENABLED) {
        await sendToWeb3Forms(formData);
        // Only once the visitor has their answer, and never awaited: the backend copy
        // (which carries the marketing opt-in) is best-effort and can't delay or fail it.
        void submitFormToBackend(formData);
        return { status: "created" };
    }

    return submitFormToBackendPrimary(formData);
};

export const sendToWeb3Forms = (formData: FormSubmissionData): Promise<Web3FormsResponse> => {
    const phone = formData.phone ? formatPhone(formData.phone) : "";
    return postToWeb3Forms({
        subject: `Novo contato - ${formData.name} ${formData.lastName}`,
        from_name: "ApologetIA",
        name: `${formData.name} ${formData.lastName}`,
        email: formData.email,
        telefone: phone || "Não informado",
        decisao_por_cristo: formData.decisaoPorCristo ? "Sim" : "Não",
        ...(formData.religiousDataConsent && { maior_de_18_e_autoriza_uso: "Sim" }),
        localizacao: formData.location || "Não informada",
        message: `Novo contato recebido através do site ApologetIA:\n\nNome: ${formData.name} ${formData.lastName}\nEmail: ${formData.email}${phone ? `\nTelefone: ${phone}` : ""}\nDecisão por Cristo: ${formData.decisaoPorCristo ? "Sim" : "Não"}${formData.religiousDataConsent ? "\nMaior de 18 anos e autoriza o uso da informação religiosa: Sim" : ""}${formData.location ? `\nLocalização: ${formData.location}` : ""}`,
    });
};

const useFormSubmission = () => {
    return useMutation({
        mutationFn: (formData: FormSubmissionData) => formSubmission(formData),
    });
};

export default useFormSubmission;
