import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface ApplicationData {
    status: string;
    name: string;
    whatsapp: string;
    answer: string;
    timestamp: bigint;
    phone: string;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface backendInterface {
    getApplications(): Promise<Array<ApplicationData>>;
    getTotalApplications(): Promise<bigint>;
    getWebhookUrl(): Promise<string>;
    isAdmin(caller: Principal): Promise<boolean>;
    setWebhookUrl(url: string): Promise<void>;
    submitApplication(name: string, phone: string, whatsapp: string, status: string, answer: string): Promise<boolean>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
}
