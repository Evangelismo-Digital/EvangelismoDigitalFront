export interface FormSubmissionData {
    name: string;
    lastName: string;
    email: string;
    /** Digits only; empty when not given. */
    phone: string;
    decisaoPorCristo: boolean;
    location: string | null;
    /** The visitor ticked the marketing e-mail checkbox (unticked by default). */
    marketingOptIn: boolean;
}