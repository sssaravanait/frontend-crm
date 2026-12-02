import { apiClient } from "../api/axiosClient";
import type { SettingsFormData, SettingsResponse } from "../types/setting.types";

export const getSettings = async (): Promise<SettingsResponse> => {
    const { data } = await apiClient.get<SettingsResponse>("/settings");
    return data;
}

export const updateSettings = async (payload: SettingsFormData): Promise<SettingsResponse> => {
    const { data } = await apiClient.post<SettingsResponse>("/settings", payload);
    return data;
}