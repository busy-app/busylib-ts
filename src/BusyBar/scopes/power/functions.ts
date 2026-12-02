import type { RequestClient } from 'BusyBar/client/types';
import type { RequestOptionsFor } from 'BusyBar/client/types.internal';
import type { ChargingSettings, PowerChargingParams, PowerSleepParams, SleepSettings } from 'BusyBar/scopes/power/types';
import type { SuccessResponse } from 'BusyBar/types';

/**
 * Get sleep settings: whether the device goes to sleep after the mode switch is moved to OFF, and after what delay.
 *
 * @param {RequestClient} client - BUSY Bar client.
 * @param {RequestOptions} [options] - Optional request options.
 *   @param {RequestOptions['timeout']} [options.timeout] - Request timeout in milliseconds.
 *   @param {RequestOptions['signal']} [options.signal] - AbortSignal to cancel the request.
 * @returns {Promise<SleepSettings>} A promise that resolves to the sleep settings.
 */
export async function powerSleepGet<C extends RequestClient>(client: C, options?: RequestOptionsFor<C>): Promise<SleepSettings> {
  return client.GET('/power/sleep', options);
}

/**
 * Set sleep settings.
 *
 * @param {RequestClient} client - BUSY Bar client.
 * @param {PowerSleepParams} params - Sleep parameters:
 *   @param {PowerSleepParams['sleep']} [params.sleep] - Sleep mode: `never` or `after_holdoff`.
 *   @param {PowerSleepParams['sleep_holdoff']} [params.sleep_holdoff] - Delay in milliseconds between moving the mode switch to OFF and going to sleep; only relevant for `after_holdoff`.
 * @param {RequestOptions} [options] - Optional request options.
 *   @param {RequestOptions['timeout']} [options.timeout] - Request timeout in milliseconds.
 *   @param {RequestOptions['signal']} [options.signal] - AbortSignal to cancel the request.
 * @returns {Promise<SuccessResponse>} A promise that resolves on success.
 */
export async function powerSleepSet<C extends RequestClient>(client: C, params: PowerSleepParams, options?: RequestOptionsFor<C>): Promise<SuccessResponse> {
  const { sleep, sleep_holdoff } = params;

  return client.POST('/power/sleep', {
    body: {
      sleep,
      sleep_holdoff
    },
    ...options
  });
}

/**
 * Get charging settings: the charge level maintained while the device is plugged in.
 *
 * @param {RequestClient} client - BUSY Bar client.
 * @param {RequestOptions} [options] - Optional request options.
 *   @param {RequestOptions['timeout']} [options.timeout] - Request timeout in milliseconds.
 *   @param {RequestOptions['signal']} [options.signal] - AbortSignal to cancel the request.
 * @returns {Promise<ChargingSettings>} A promise that resolves to the charging settings.
 */
export async function powerChargingGet<C extends RequestClient>(client: C, options?: RequestOptionsFor<C>): Promise<ChargingSettings> {
  return client.GET('/power/charging', options);
}

/**
 * Set charging settings.
 *
 * @param {RequestClient} client - BUSY Bar client.
 * @param {PowerChargingParams} params - Charging parameters:
 *   @param {PowerChargingParams['charge_limit']} [params.charge_limit] - Charge level in percent maintained while the device is plugged in.
 * @param {RequestOptions} [options] - Optional request options.
 *   @param {RequestOptions['timeout']} [options.timeout] - Request timeout in milliseconds.
 *   @param {RequestOptions['signal']} [options.signal] - AbortSignal to cancel the request.
 * @returns {Promise<SuccessResponse>} A promise that resolves on success.
 */
export async function powerChargingSet<C extends RequestClient>(
  client: C,
  params: PowerChargingParams,
  options?: RequestOptionsFor<C>
): Promise<SuccessResponse> {
  const { charge_limit } = params;

  return client.POST('/power/charging', {
    body: {
      charge_limit
    },
    ...options
  });
}
