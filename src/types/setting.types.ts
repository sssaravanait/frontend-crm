export interface SettingsFormData {
    site_name: string;
    contact_email: string;
}

export interface SettingsResponse {
    success: boolean;
    data: SettingsFormData
}