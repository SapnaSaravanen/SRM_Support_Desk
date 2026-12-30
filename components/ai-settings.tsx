"use client";

import { useState } from "react";
import { AI_PROVIDERS, isAiProviderName } from "@/lib/ai";
import type { AiProviderName } from "@/lib/ai";
import type { AiProviderPublic } from "@/lib/types";

const initialProvider = AI_PROVIDERS[0];

async function readJson(
  response: Response
): Promise<Record<string, unknown> | null> {
  return (await response.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function AiSettings({
  initialProviders,
  initialLoadError = "",
}: {
  initialProviders: AiProviderPublic[];
  initialLoadError?: string;
}) {
  const [providers, setProviders] =
    useState<AiProviderPublic[]>(initialProviders);
  const [loadError, setLoadError] = useState(initialLoadError);

  const [providerName, setProviderName] = useState<AiProviderName>(
    initialProvider.name
  );
  const [address, setAddress] = useState<string>(initialProvider.address);
  const [apiKey, setApiKey] = useState("");
  const [models, setModels] = useState<string[]>([]);
  const [model, setModel] = useState("");
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyAction, setBusyAction] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [listMessage, setListMessage] = useState("");
  const [listError, setListError] = useState("");

  function chooseProvider(value: string) {
    if (!isAiProviderName(value)) return;
    setProviderName(value);
    const preset = AI_PROVIDERS.find((item) => item.name === value);
    setAddress(preset?.address ?? "");
    setModels([]);
    setModel("");
    setFormMessage("");
    setFormError("");
  }

  async function refreshProviders() {
    const response = await fetch("/api/ai/providers", { cache: "no-store" });
    const result = await readJson(response);
    if (!response.ok) {
      throw new Error(
        typeof result?.error === "string"
          ? result.error
          : "Could not load AI settings. Please try again."
      );
    }
    const list = Array.isArray(result?.providers)
      ? (result.providers as AiProviderPublic[])
      : [];
    setProviders(list);
    setLoadError("");
  }

  async function checkKey() {
    setChecking(true);
    setFormMessage("");
    setFormError("");
    setModels([]);
    setModel("");

    try {
      const response = await fetch("/api/ai/providers/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, apiKey }),
      });
      const result = await readJson(response);

      if (!response.ok) {
        setFormError(
          typeof result?.error === "string"
            ? result.error
            : "Could not check the API key. Please try again."
        );
        return;
      }

      const modelList = Array.isArray(result?.models)
        ? result.models.filter(
            (item): item is string => typeof item === "string"
          )
        : [];

      if (modelList.length === 0) {
        setFormError("No models were returned for this key.");
        return;
      }

      setModels(modelList);
      setModel(modelList[0]);
      setFormMessage("Key works. Choose a model and click Save.");
    } catch {
      setFormError("Could not check the API key. Please try again.");
    } finally {
      setChecking(false);
    }
  }

  async function saveProvider() {
    setSaving(true);
    setFormMessage("");
    setFormError("");

    try {
      const response = await fetch("/api/ai/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: providerName,
          address,
          model,
          apiKey,
        }),
      });
      const result = await readJson(response);

      if (!response.ok) {
        setFormError(
          typeof result?.error === "string"
            ? result.error
            : "Could not save AI settings. Please try again."
        );
        return;
      }

      setApiKey("");
      setFormMessage("Saved. The API key is hidden and stored encrypted.");
      try {
        await refreshProviders();
      } catch (error) {
        setListError(
          errorMessage(error, "Could not refresh saved AI settings.")
        );
      }
    } catch {
      setFormError("Could not save AI settings. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function activateProvider(name: AiProviderName) {
    setBusyAction(`use:${name}`);
    setListMessage("");
    setListError("");

    try {
      const response = await fetch("/api/ai/providers/active", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const result = await readJson(response);
      if (!response.ok) {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Could not use this provider. Please try again."
        );
      }
      await refreshProviders();
      setListMessage(`${name} is now active.`);
    } catch (error) {
      setListError(errorMessage(error, "Could not use this provider."));
    } finally {
      setBusyAction("");
    }
  }

  async function turnOff() {
    setBusyAction("off");
    setListMessage("");
    setListError("");

    try {
      const response = await fetch("/api/ai/providers/active", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: null }),
      });
      const result = await readJson(response);
      if (!response.ok) {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Could not turn AI off. Please try again."
        );
      }
      await refreshProviders();
      setListMessage("AI is turned off.");
    } catch (error) {
      setListError(errorMessage(error, "Could not turn AI off."));
    } finally {
      setBusyAction("");
    }
  }

  async function removeProvider(name: AiProviderName) {
    setBusyAction(`remove:${name}`);
    setListMessage("");
    setListError("");

    try {
      const response = await fetch(
        `/api/ai/providers/${encodeURIComponent(name)}`,
        { method: "DELETE" }
      );
      const result = await readJson(response);
      if (!response.ok) {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Could not remove provider. Please try again."
        );
      }
      await refreshProviders();
      setListMessage(`${name} was removed.`);
    } catch (error) {
      setListError(errorMessage(error, "Could not remove provider."));
    } finally {
      setBusyAction("");
    }
  }

  const hasActiveProvider = providers.some((provider) => provider.active);

  return (
    <div className="mt-8 space-y-8">
      <section className="rounded-lg border border-gray-200 p-5">
        <h2 className="text-lg font-semibold text-blue-700">
          Choose a provider
        </h2>

        <div className="mt-4 max-w-xl space-y-4">
          <div>
            <label
              htmlFor="ai-provider"
              className="block text-sm font-medium text-gray-900"
            >
              Provider
            </label>
            <select
              id="ai-provider"
              name="ai-provider"
              autoComplete="off"
              value={providerName}
              onChange={(event) => chooseProvider(event.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none"
            >
              {AI_PROVIDERS.map((provider) => (
                <option key={provider.name} value={provider.name}>
                  {provider.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ai-address"
              className="block text-sm font-medium text-gray-900"
            >
              Address
            </label>
            <input
              id="ai-address"
              name="ai-address"
              type="url"
              autoComplete="off"
              spellCheck={false}
              value={address}
              readOnly={providerName !== "Other"}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="https://example.com/v1"
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 read-only:bg-gray-50 focus:border-blue-600 focus:outline-none"
            />
            {providerName === "Other" && (
              <p className="mt-1 text-xs text-gray-500">
                Address must start with https://
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="ai-api-key"
              className="block text-sm font-medium text-gray-900"
            >
              API key
            </label>
            <input
              id="ai-api-key"
              name="ai-api-key"
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={checkKey}
              disabled={checking}
              className="rounded-lg border border-blue-700 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-60"
            >
              {checking ? "Checking..." : "Check key"}
            </button>
            <button
              type="button"
              onClick={saveProvider}
              disabled={saving}
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>

          <div>
            <label
              htmlFor="ai-model"
              className="block text-sm font-medium text-gray-900"
            >
              Model
            </label>
            <select
              id="ai-model"
              name="ai-model"
              autoComplete="off"
              value={model}
              onChange={(event) => setModel(event.target.value)}
              disabled={models.length === 0}
              className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none disabled:bg-gray-50 disabled:text-gray-500"
            >
              <option value="">
                {models.length === 0
                  ? "Check key first to load models"
                  : "Choose a model"}
              </option>
              {models.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {formMessage && (
            <p className="text-sm text-blue-700" role="status">
              {formMessage}
            </p>
          )}
          {formError && (
            <p className="text-sm text-red-600" role="alert">
              {formError}
            </p>
          )}
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 p-5">
        <h2 className="text-lg font-semibold text-blue-700">Saved providers</h2>

        {loadError && (
          <p className="mt-3 rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-700">
            {loadError}
          </p>
        )}

        {providers.length === 0 ? (
          <p className="mt-3 text-sm text-gray-600">
            No AI provider saved yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {providers.map((provider) => (
              <div
                key={provider.name}
                className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-gray-200 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {provider.name}
                    {provider.active && (
                      <span className="ml-2 inline-block rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                        Active
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    Model: {provider.model}
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    Last 4 characters: {provider.hint}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      activateProvider(provider.name as AiProviderName)
                    }
                    disabled={
                      provider.active || busyAction !== ""
                    }
                    className="rounded-lg border border-blue-700 px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-60"
                  >
                    Use this
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      removeProvider(provider.name as AiProviderName)
                    }
                    disabled={busyAction !== ""}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={turnOff}
            disabled={!hasActiveProvider || busyAction !== ""}
            className="rounded-lg border border-blue-700 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-60"
          >
            Turn AI off
          </button>
          {listMessage && (
            <p className="text-sm text-blue-700" role="status">
              {listMessage}
            </p>
          )}
          {listError && (
            <p className="text-sm text-red-600" role="alert">
              {listError}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
