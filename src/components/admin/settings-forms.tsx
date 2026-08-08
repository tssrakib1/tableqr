"use client";

import { useActionState, useRef, useState } from "react";
import type { Settings } from "@/db/schema";
import {
  changePasswordAction,
  saveDeliverySettings,
  savePaymentSettings,
  saveRestaurantSettings,
  testDeliveryProviderConnectionAction,
  type FormState,
} from "@/app/admin/actions";
import { DELIVERY_PROVIDERS } from "@/lib/delivery/providers/factory";
import {
  Alert,
  Card,
  ImageField,
  Input,
  Select,
  SubmitButton,
  Toggle,
} from "@/components/admin/ui";

const initial: FormState = {};

export function RestaurantForm({ settings }: { settings: Settings }) {
  const [state, action] = useActionState(saveRestaurantSettings, initial);
  return (
    <Card title="Brand & contact" description="Shown on the customer menu and order receipts">
      <form id="restaurant-form" action={action} className="space-y-4">
        <Alert state={state} />
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageField name="logoUrl" label="Logo" defaultValue={settings.logoUrl} />
          <ImageField
            name="coverUrl"
            label="Cover image"
            defaultValue={settings.coverUrl}
            aspect="wide"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Restaurant name" name="restaurantName" defaultValue={settings.restaurantName} required />
          <Input label="Tagline" name="tagline" defaultValue={settings.tagline} />
          <Input label="Phone" name="phone" defaultValue={settings.phone} placeholder="+8801XXXXXXXXX" />
          <Input label="Address" name="address" defaultValue={settings.address} />
          <Input label="Business hours" name="businessHours" defaultValue={settings.businessHours} />
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Primary theme color
            </span>
            <div className="flex items-center gap-3">
              <input
                type="color"
                name="themeColor"
                defaultValue={settings.themeColor}
                className="h-11 w-16 cursor-pointer rounded-xl border border-slate-200 bg-white p-1"
              />
              <span className="text-xs text-slate-500">Applies to buttons, tabs and QR codes</span>
            </div>
          </label>
          <Input label="Currency symbol" name="currencySymbol" defaultValue={settings.currencySymbol} required />
        </div>
        <SubmitButton />
      </form>
    </Card>
  );
}

type DeliveryFormSettings = Omit<
  Settings,
  | "pandagoApiKey"
  | "pandagoClientSecret"
  | "pandagoWebhookSecret"
  | "pathaoClientSecret"
  | "redxAccessToken"
  | "steadfastApiKey"
  | "steadfastSecretKey"
  | "paperflyPassword"
  | "ecourierApiKey"
  | "ecourierApiSecret"
  | "customApiKey"
  | "customApiSecret"
  | "customWebhookSecret"
> & {
  hasPandagoApiKey: boolean;
  hasPandagoClientSecret: boolean;
  hasPandagoWebhookSecret: boolean;
  hasPathaoClientSecret: boolean;
  hasRedxAccessToken: boolean;
  hasSteadfastApiKey: boolean;
  hasSteadfastSecretKey: boolean;
  hasPaperflyPassword: boolean;
  hasECourierApiKey: boolean;
  hasECourierApiSecret: boolean;
  hasCustomApiKey: boolean;
  hasCustomApiSecret: boolean;
  hasCustomWebhookSecret: boolean;
};

export function DeliveryForm({ settings }: { settings: DeliveryFormSettings }) {
  const [state, action] = useActionState(saveDeliverySettings, initial);
  const [testState, testAction] = useActionState(testDeliveryProviderConnectionAction, initial);
  const [provider, setProvider] = useState(settings.deliveryProvider);
  const testFormRef = useRef<HTMLFormElement | null>(null);

  const isManualSelected = provider === "manual";
  const isPandagoSelected = provider === "pandago";
  const isPathaoSelected = provider === "pathao";
  const isRedxSelected = provider === "redx";
  const isSteadfastSelected = provider === "steadfast";
  const isPaperflySelected = provider === "paperfly";
  const isECourierSelected = provider === "ecourier";
  const isCustomSelected = provider === "custom";

  const providerLabel = DELIVERY_PROVIDERS[provider as keyof typeof DELIVERY_PROVIDERS]?.label ?? "Provider";

  const runTestConnection = () => {
    testFormRef.current?.requestSubmit();
  };

  const pandagoRequiredFields = [
    { label: "API key", value: settings.hasPandagoApiKey },
    { label: "Client ID", value: settings.pandagoClientId },
    { label: "Client secret", value: settings.hasPandagoClientSecret },
    { label: "Shop / Merchant ID", value: settings.pandagoShopId },
    { label: "Pickup location ID", value: settings.pandagoPickupLocationId },
    { label: "Webhook secret", value: settings.hasPandagoWebhookSecret },
    { label: "Pickup name", value: settings.pandagoPickupName },
    { label: "Pickup phone", value: settings.pandagoPickupPhone },
    { label: "Pickup address", value: settings.pandagoPickupAddress },
    { label: "Pickup latitude", value: settings.pandagoPickupLatitude },
    { label: "Pickup longitude", value: settings.pandagoPickupLongitude },
  ];

  const missingPandagoFields = pandagoRequiredFields.filter((field) => !field.value).map((field) => field.label);
  const pandagoStatus = settings.pandagoEnabled
    ? missingPandagoFields.length > 0
      ? { label: "Configuration incomplete", tone: "bg-amber-50 text-amber-700", message: missingPandagoFields.join(", ") }
      : { label: "Ready for test", tone: "bg-emerald-50 text-emerald-700", message: "Official API endpoint required before a live connection can be checked." }
    : { label: "Not configured", tone: "bg-slate-100 text-slate-500", message: "Enable PandaGo integration and complete the required fields." };

  return (
    <Card title="Delivery settings" description="Controls delivery provider configuration and the delivery ordering flow.">
      <form action={testAction} ref={testFormRef} className="hidden">
        <input name="provider" value={provider} readOnly />
      </form>
      <form action={action} className="space-y-4">
        <Alert state={state} />
        <div className="grid gap-4 md:grid-cols-2">
          <Toggle
            name="deliveryEnabled"
            label="Accept delivery orders"
            description="Turning this off disables delivery orders from the customer app."
            defaultChecked={settings.deliveryEnabled}
          />
          {!isManualSelected ? (
            <Toggle
              name={
                isPandagoSelected
                  ? "pandagoEnabled"
                  : isPathaoSelected
                  ? "pathaoEnabled"
                  : isRedxSelected
                  ? "redxEnabled"
                  : isSteadfastSelected
                  ? "steadfastEnabled"
                  : isPaperflySelected
                  ? "paperflyEnabled"
                  : isECourierSelected
                  ? "ecourierEnabled"
                  : isCustomSelected
                  ? "customEnabled"
                  : "pandagoEnabled"
              }
              label={`Enable ${providerLabel}`}
              description={`Allow ${providerLabel} to be selected when delivery is requested.`}
              defaultChecked={
                isPandagoSelected
                  ? settings.pandagoEnabled
                  : isPathaoSelected
                  ? settings.pathaoEnabled
                  : isRedxSelected
                  ? settings.redxEnabled
                  : isSteadfastSelected
                  ? settings.steadfastEnabled
                  : isPaperflySelected
                  ? settings.paperflyEnabled
                  : isECourierSelected
                  ? settings.ecourierEnabled
                  : isCustomSelected
                  ? settings.customEnabled
                  : false
              }
            />
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Delivery provider"
            name="deliveryProvider"
            defaultValue={settings.deliveryProvider}
            onChange={(event) => setProvider(event.target.value)}
          >
            {Object.entries(DELIVERY_PROVIDERS).map(([value, provider]) => (
              <option key={value} value={value}>
                {provider.label}
              </option>
            ))}
          </Select>
          {(isPandagoSelected || isPathaoSelected) && (
            <Select
              label="Environment"
              name={isPandagoSelected ? "pandagoEnvironment" : "pathaoEnvironment"}
              defaultValue={isPandagoSelected ? settings.pandagoEnvironment : settings.pathaoEnvironment}
            >
              <option value="sandbox">Sandbox</option>
              <option value="production">Production</option>
            </Select>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label={`Delivery charge (${settings.currencySymbol})`}
            name="deliveryCharge"
            type="number"
            step="0.01"
            min={0}
            defaultValue={Number(settings.deliveryCharge)}
          />
          <Input
            label={`Minimum order (${settings.currencySymbol})`}
            name="minimumOrder"
            type="number"
            step="0.01"
            min={0}
            defaultValue={Number(settings.minimumOrder)}
          />
        </div>

        {isManualSelected ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-slate-700">
            <p className="font-semibold text-slate-900">Manual rider fallback</p>
            <p className="mt-2 text-sm text-slate-600">
              Orders will be handled manually by your in-house rider workflow. No external API settings are required.
            </p>
          </div>
        ) : null}

        {isPandagoSelected ? (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Pandago base URL"
                name="pandagoBaseUrl"
                defaultValue={settings.pandagoBaseUrl}
                placeholder="https://api.pandago.com"
              />
              <Input label="Shop / Merchant ID" name="pandagoShopId" defaultValue={settings.pandagoShopId} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Client ID" name="pandagoClientId" defaultValue={settings.pandagoClientId} />
              <Input
                label="Client Secret"
                name="pandagoClientSecret"
                defaultValue=""
                placeholder={settings.hasPandagoClientSecret ? "Saved secret hidden" : ""}
                autoComplete="new-password"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="API key"
                name="pandagoApiKey"
                defaultValue=""
                placeholder={settings.hasPandagoApiKey ? "Saved secret hidden" : ""}
                autoComplete="new-password"
              />
              <Input
                label="Webhook secret"
                name="pandagoWebhookSecret"
                defaultValue=""
                placeholder={settings.hasPandagoWebhookSecret ? "Saved secret hidden" : ""}
                autoComplete="new-password"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Pickup location ID"
                name="pandagoPickupLocationId"
                defaultValue={settings.pandagoPickupLocationId}
              />
              <Input label="Pickup name" name="pandagoPickupName" defaultValue={settings.pandagoPickupName} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Pickup phone" name="pandagoPickupPhone" defaultValue={settings.pandagoPickupPhone} />
              <Input
                label="Pickup address"
                name="pandagoPickupAddress"
                defaultValue={settings.pandagoPickupAddress}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Pickup latitude" name="pandagoPickupLatitude" defaultValue={settings.pandagoPickupLatitude} />
              <Input label="Pickup longitude" name="pandagoPickupLongitude" defaultValue={settings.pandagoPickupLongitude} />
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
              <p className="text-sm font-semibold text-slate-900">PandaGo connection status</p>
              <p className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${pandagoStatus.tone}`}>
                {pandagoStatus.label}
              </p>
              <p className="mt-2 text-xs text-slate-500">{pandagoStatus.message}</p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={runTestConnection}
                  disabled={!settings.pandagoEnabled}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:bg-slate-200 disabled:text-slate-500"
                >
                  Test connection
                </button>
                <p className="mt-2 text-xs text-slate-500">
                  Official API endpoint required before this can be enabled for live testing.
                </p>
                {testState?.error ? <p className="mt-2 text-xs text-rose-600">{testState.error}</p> : null}
                {testState?.message ? <p className="mt-2 text-xs text-emerald-700">{testState.message}</p> : null}
              </div>
            </div>
          </div>
        ) : null}

        {isPathaoSelected ? (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Pathao base URL" name="pathaoBaseUrl" defaultValue={settings.pathaoBaseUrl} placeholder="https://api.pathao.com" />
              <Input label="Client ID" name="pathaoClientId" defaultValue={settings.pathaoClientId} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Client Secret"
                name="pathaoClientSecret"
                defaultValue=""
                placeholder={settings.hasPathaoClientSecret ? "Saved secret hidden" : ""}
                autoComplete="new-password"
              />
              <Input label="Username" name="pathaoUsername" defaultValue={settings.pathaoUsername} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Password"
                name="pathaoPassword"
                type="password"
                defaultValue=""
                placeholder={settings.pathaoPassword ? "Saved secret hidden" : ""}
                autoComplete="new-password"
              />
              <Input label="Store ID" name="pathaoStoreId" defaultValue={settings.pathaoStoreId} />
            </div>
            <Input label="Webhook secret" name="pathaoWebhookSecret" defaultValue="" placeholder={settings.pathaoWebhookSecret ? "Saved secret hidden" : ""} autoComplete="new-password" />
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
              <p className="text-sm font-semibold text-slate-900">{providerLabel} configuration</p>
              <p className="mt-2 text-xs text-slate-500">Official API documentation is required before a live connection can be verified.</p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={runTestConnection}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                >
                  Test connection
                </button>
                {testState?.error ? <p className="mt-2 text-xs text-rose-600">{testState.error}</p> : null}
                {testState?.message ? <p className="mt-2 text-xs text-emerald-700">{testState.message}</p> : null}
              </div>
            </div>
          </div>
        ) : null}

        {isRedxSelected ? (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="RedX base URL" name="redxBaseUrl" defaultValue={settings.redxBaseUrl} placeholder="https://api.redx.com" />
              <Input label="Access token" name="redxAccessToken" defaultValue="" placeholder={settings.hasRedxAccessToken ? "Saved token hidden" : ""} autoComplete="new-password" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Store ID" name="redxStoreId" defaultValue={settings.redxStoreId} />
              <Input label="Webhook secret" name="redxWebhookSecret" defaultValue="" placeholder={settings.redxWebhookSecret ? "Saved secret hidden" : ""} autoComplete="new-password" />
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
              <p className="text-sm font-semibold text-slate-900">{providerLabel} configuration</p>
              <p className="mt-2 text-xs text-slate-500">Official API documentation is required before a live connection can be verified.</p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={runTestConnection}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                >
                  Test connection
                </button>
                {testState?.error ? <p className="mt-2 text-xs text-rose-600">{testState.error}</p> : null}
                {testState?.message ? <p className="mt-2 text-xs text-emerald-700">{testState.message}</p> : null}
              </div>
            </div>
          </div>
        ) : null}

        {isSteadfastSelected ? (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="SteadFast base URL" name="steadfastBaseUrl" defaultValue={settings.steadfastBaseUrl} placeholder="https://api.steadfast.com" />
              <Input label="API key" name="steadfastApiKey" defaultValue="" placeholder={settings.hasSteadfastApiKey ? "Saved secret hidden" : ""} autoComplete="new-password" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Secret key" name="steadfastSecretKey" defaultValue="" placeholder={settings.hasSteadfastSecretKey ? "Saved secret hidden" : ""} autoComplete="new-password" />
              <Input label="Webhook secret" name="steadfastWebhookSecret" defaultValue="" placeholder={settings.steadfastWebhookSecret ? "Saved secret hidden" : ""} autoComplete="new-password" />
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
              <p className="text-sm font-semibold text-slate-900">{providerLabel} configuration</p>
              <p className="mt-2 text-xs text-slate-500">Official API documentation is required before a live connection can be verified.</p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={runTestConnection}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                >
                  Test connection
                </button>
                {testState?.error ? <p className="mt-2 text-xs text-rose-600">{testState.error}</p> : null}
                {testState?.message ? <p className="mt-2 text-xs text-emerald-700">{testState.message}</p> : null}
              </div>
            </div>
          </div>
        ) : null}

        {isPaperflySelected ? (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Paperfly base URL" name="paperflyBaseUrl" defaultValue={settings.paperflyBaseUrl} placeholder="https://api.paperfly.com" />
              <Input label="Merchant code" name="paperflyMerchantCode" defaultValue={settings.paperflyMerchantCode} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Username" name="paperflyUsername" defaultValue={settings.paperflyUsername} />
              <Input label="Password" name="paperflyPassword" type="password" defaultValue="" placeholder={settings.hasPaperflyPassword ? "Saved secret hidden" : ""} autoComplete="new-password" />
            </div>
            <Input label="Webhook secret" name="paperflyWebhookSecret" defaultValue="" placeholder={settings.paperflyWebhookSecret ? "Saved secret hidden" : ""} autoComplete="new-password" />
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
              <p className="text-sm font-semibold text-slate-900">{providerLabel} configuration</p>
              <p className="mt-2 text-xs text-slate-500">Official API documentation is required before a live connection can be verified.</p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={runTestConnection}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                >
                  Test connection
                </button>
                {testState?.error ? <p className="mt-2 text-xs text-rose-600">{testState.error}</p> : null}
                {testState?.message ? <p className="mt-2 text-xs text-emerald-700">{testState.message}</p> : null}
              </div>
            </div>
          </div>
        ) : null}

        {isECourierSelected ? (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="eCourier base URL" name="ecourierBaseUrl" defaultValue={settings.ecourierBaseUrl} placeholder="https://api.ecourier.com" />
              <Input label="API key" name="ecourierApiKey" defaultValue="" placeholder={settings.hasECourierApiKey ? "Saved secret hidden" : ""} autoComplete="new-password" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="API secret" name="ecourierApiSecret" defaultValue="" placeholder={settings.hasECourierApiSecret ? "Saved secret hidden" : ""} autoComplete="new-password" />
              <Input label="User ID" name="ecourierUserId" defaultValue={settings.ecourierUserId} />
            </div>
            <Input label="Webhook secret" name="ecourierWebhookSecret" defaultValue="" placeholder={settings.ecourierWebhookSecret ? "Saved secret hidden" : ""} autoComplete="new-password" />
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
              <p className="text-sm font-semibold text-slate-900">{providerLabel} configuration</p>
              <p className="mt-2 text-xs text-slate-500">Official API documentation is required before a live connection can be verified.</p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={runTestConnection}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                >
                  Test connection
                </button>
                {testState?.error ? <p className="mt-2 text-xs text-rose-600">{testState.error}</p> : null}
                {testState?.message ? <p className="mt-2 text-xs text-emerald-700">{testState.message}</p> : null}
              </div>
            </div>
          </div>
        ) : null}

        {isCustomSelected ? (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Provider name" name="customProviderName" defaultValue={settings.customProviderName} />
              <Input label="Custom base URL" name="customBaseUrl" defaultValue={settings.customBaseUrl} placeholder="https://api.customprovider.com" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Create endpoint" name="customCreateEndpoint" defaultValue={settings.customCreateEndpoint} placeholder="/deliveries" />
              <Input label="Status endpoint" name="customStatusEndpoint" defaultValue={settings.customStatusEndpoint} placeholder="/deliveries/status" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Cancel endpoint" name="customCancelEndpoint" defaultValue={settings.customCancelEndpoint} placeholder="/deliveries/cancel" />
              <Input label="Auth type" name="customAuthType" defaultValue={settings.customAuthType} placeholder="Bearer, Basic, etc." />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="API key" name="customApiKey" defaultValue="" placeholder={settings.hasCustomApiKey ? "Saved secret hidden" : ""} autoComplete="new-password" />
              <Input label="API secret" name="customApiSecret" defaultValue="" placeholder={settings.hasCustomApiSecret ? "Saved secret hidden" : ""} autoComplete="new-password" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Header name" name="customHeaderName" defaultValue={settings.customHeaderName} placeholder="Authorization" />
              <Input label="Webhook secret" name="customWebhookSecret" defaultValue="" placeholder={settings.hasCustomWebhookSecret ? "Saved secret hidden" : ""} autoComplete="new-password" />
            </div>
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
              <p className="text-sm font-semibold text-slate-900">{providerLabel} configuration</p>
              <p className="mt-2 text-xs text-slate-500">Official API documentation is required before a live connection can be verified.</p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={runTestConnection}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                >
                  Test connection
                </button>
                {testState?.error ? <p className="mt-2 text-xs text-rose-600">{testState.error}</p> : null}
                {testState?.message ? <p className="mt-2 text-xs text-emerald-700">{testState.message}</p> : null}
              </div>
            </div>
          </div>
        ) : null}

        <SubmitButton />
      </form>
    </Card>
  );
}

export function PaymentForm({ settings }: { settings: Settings }) {
  const [state, action] = useActionState(savePaymentSettings, initial);
  return (
    <Card title="Manual payments" description="Enable cash and mobile transfer methods for customers">
      <form id="payment-form" action={action} className="space-y-4">
        <Alert state={state} />
        <Toggle
          name="cashPaymentEnabled"
          label="Enable cash payments"
          description="Customers can place orders and pay in cash"
          defaultChecked={settings.cashPaymentEnabled}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Toggle
            name="bkashEnabled"
            label="Enable bKash"
            defaultChecked={settings.bkashEnabled}
          />
          <Input label="bKash number" name="bkashNumber" defaultValue={settings.bkashNumber} />
          <Select label="bKash account type" name="bkashAccountType" defaultValue={settings.bkashAccountType}>
            <option value="Personal">Personal</option>
            <option value="Merchant">Merchant</option>
          </Select>
          <Input label="bKash description" name="bkashDescription" defaultValue={settings.bkashDescription} />
          <Input label="bKash display name" name="bkashDisplayName" defaultValue={settings.bkashDisplayName} />
          <ImageField name="bkashLogoUrl" label="bKash logo" defaultValue={settings.bkashLogoUrl} />
          <Toggle
            name="nagadEnabled"
            label="Enable Nagad"
            defaultChecked={settings.nagadEnabled}
          />
          <Input label="Nagad number" name="nagadNumber" defaultValue={settings.nagadNumber} />
          <Select label="Nagad account type" name="nagadAccountType" defaultValue={settings.nagadAccountType}>
            <option value="Personal">Personal</option>
            <option value="Merchant">Merchant</option>
          </Select>
          <Input label="Nagad description" name="nagadDescription" defaultValue={settings.nagadDescription} />
          <Input label="Nagad display name" name="nagadDisplayName" defaultValue={settings.nagadDisplayName} />
          <ImageField name="nagadLogoUrl" label="Nagad logo" defaultValue={settings.nagadLogoUrl} />
          <Toggle
            name="rocketEnabled"
            label="Enable Rocket"
            defaultChecked={settings.rocketEnabled}
          />
          <Input label="Rocket number" name="rocketNumber" defaultValue={settings.rocketNumber} />
          <Select label="Rocket account type" name="rocketAccountType" defaultValue={settings.rocketAccountType}>
            <option value="Personal">Personal</option>
            <option value="Merchant">Merchant</option>
          </Select>
          <Input label="Rocket description" name="rocketDescription" defaultValue={settings.rocketDescription} />
          <Input label="Rocket display name" name="rocketDisplayName" defaultValue={settings.rocketDisplayName} />
          <ImageField name="rocketLogoUrl" label="Rocket logo" defaultValue={settings.rocketLogoUrl} />
        </div>
        <SubmitButton />
      </form>
    </Card>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePasswordAction, initial);
  return (
    <Card title="Security" description="Change the owner panel password">
      <form id="password-form" action={action} className="space-y-4">
        <Alert state={state} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Current password" name="currentPassword" type="password" required />
          <Input label="New password" name="newPassword" type="password" required minLength={6} />
        </div>
        <SubmitButton>Update password</SubmitButton>
      </form>
    </Card>
  );
}
