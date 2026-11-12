export interface AppConfig {
  ITERATIONS_COUNT: number;
  ITERATIONS_DELAY_MS: number;
  MAX_DOCUMENT_CHARS: number;
  REQUEST_TIMEOUT_MS: number;
}

const DEFAULT_CONFIG: AppConfig = {
  ITERATIONS_COUNT: 3,
  ITERATIONS_DELAY_MS: 2000,
  MAX_DOCUMENT_CHARS: 100_000,
  REQUEST_TIMEOUT_MS: 120_000,
};

let config: AppConfig | undefined;

/**
 * Публичные настройки приходят с прокси-бекенда.
 * Ключ, URL и модель DeepSeek в браузер не попадают.
 */
export async function loadConfig(): Promise<AppConfig> {
  if (!config) {
    const response = await fetch('/api/config', {cache: 'no-store'});
    if (!response.ok) {
      throw new Error(`Сервер вернул ${response.status} при загрузке настроек`);
    }
    const loaded = await response.json() as Partial<AppConfig>;
    config = {...DEFAULT_CONFIG, ...loaded};
  }
  return config;
}

export const getConfig = (): AppConfig => {
  if (!config) {
    throw new Error('Конфигурация еще не загружена!');
  }
  return config;
};
