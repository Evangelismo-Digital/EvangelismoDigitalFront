export interface FormSubmissionData {
    name: string;
    lastName: string;
    email: string;
    /** Digits only; empty when not given. */
    phone: string;
    decisaoPorCristo: boolean;
    /** 18+ and consent to use the religious answer above; always true when that one is. */
    religiousDataConsent: boolean;
    location: string | null;
    /** The visitor ticked the marketing e-mail checkbox (unticked by default). */
    marketingOptIn: boolean;
}