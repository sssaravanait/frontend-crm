import { Alert, Button, Card, Form, Input, message } from 'antd';
import type { Rule } from 'antd/es/form';
import { useEffect, useState } from 'react';

import { getSettings, updateSettings } from '../services/setting.service';
import type { SettingsFormData } from '../types/setting.types';

const SITE_NAME_MAX_LENGTH = 30;

const siteNameRules: Rule[] = [
    { required: true, whitespace: true, message: 'Site name is required' },
    { max: SITE_NAME_MAX_LENGTH, message: `Site name cannot exceed ${SITE_NAME_MAX_LENGTH} characters` },
];

const contactEmailRules: Rule[] = [
    { required: true, message: 'Contact email is required' },
    { type: 'email', message: 'Enter a valid email' },
];

const getErrorMessage = (error: unknown, fallback: string): string =>
    error instanceof Error ? error.message : fallback;

export default function SettingsPage() {
    const [form] = Form.useForm<SettingsFormData>();

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let ignore = false;

        const loadSettings = async () => {
            setLoading(true);
            setLoadError(null);

            try {
                const response = await getSettings();
                if (ignore) return;

                if (!response.success) {
                    throw new Error('Failed to load settings');
                }

                form.setFieldsValue({
                    site_name: response.data.site_name,
                    contact_email: response.data.contact_email,
                });
            } catch (error) {
                if (!ignore) {
                    setLoadError(getErrorMessage(error, 'Failed to load settings'));
                }
            } finally {
                if (!ignore) setLoading(false);
            }
        };

        void loadSettings();

        return () => {
            ignore = true;
        };
    }, [form]);

    const handleSave = async (values: SettingsFormData) => {
        setSaving(true);

        try {
            await updateSettings({
                site_name: values.site_name.trim(),
                contact_email: values.contact_email.trim(),
            });
            message.success('Settings saved');
        } catch (error) {
            message.error(getErrorMessage(error, 'Failed to save settings'));
        } finally {
            setSaving(false);
        }
    };

    // const isDisabled = loading || loadError !== null;
    const isDisabled = false;

    return (
        <div className="flex flex-col gap-4">
            <h1 className="text-2xl font-semibold">Settings</h1>

            {loadError && (
                <Alert
                    type="error"
                    showIcon
                    message={loadError}
                    action={<Button size="small" onClick={() => window.location.reload()}>Retry</Button>}
                />
            )}

            <Card loading={loading}>
                <Form<SettingsFormData>
                    form={form}
                    name="settingsForm"
                    layout="vertical"
                    autoComplete="off"
                    disabled={isDisabled}
                    scrollToFirstError
                    onFinish={handleSave}
                >
                    <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                        <Form.Item label="Site Name" name="site_name" rules={siteNameRules}>
                            <Input placeholder="Enter site name" />
                        </Form.Item>

                        <Form.Item label="Contact Email" name="contact_email" rules={contactEmailRules}>
                            <Input placeholder="contact@example.com" />
                        </Form.Item>
                    </div>

                    <div className="mt-3 flex gap-3">
                        <Button type="primary" htmlType="submit" loading={saving} disabled={isDisabled}>
                            Save
                        </Button>
                    </div>
                </Form>
            </Card>
        </div>
    );
}