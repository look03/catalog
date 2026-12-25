const DEFAULT_ELASTIC_NUMBER_OF_REPLICAS = 0;

/**
 * Возвращает учётные данные Elasticsearch из env (username, password) или undefined.
 * @returns объект { username, password } или undefined
 */
export function getElasticAuth() {
  const username = process.env.ELASTIC_USERNAME;
  const password = process.env.ELASTIC_API_PASSWORD || process.env.ELASTIC_PASSWORD;

  if (!username || !password) {
    return undefined;
  }

  return {
    username,
    password,
  };
}

/**
 * Число реплик для индекса каталога. На одной локальной ноде по умолчанию 0.
 * @returns целое число реплик не меньше 0
 */
export function getElasticNumberOfReplicas(): number {
  const raw = process.env.ELASTIC_NUMBER_OF_REPLICAS;

  if (raw === undefined || raw === '') {
    return DEFAULT_ELASTIC_NUMBER_OF_REPLICAS;
  }

  const value = Number(raw);
  return Number.isInteger(value) && value >= 0 ? value : DEFAULT_ELASTIC_NUMBER_OF_REPLICAS;
}
