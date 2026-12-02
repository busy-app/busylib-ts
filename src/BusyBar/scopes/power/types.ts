import type { components } from 'Global/API';

export type SleepSettings = components['schemas']['SleepSettings'];
export type ChargingSettings = components['schemas']['ChargingSettings'];

export interface PowerSleepParams extends SleepSettings {}

export interface PowerChargingParams extends ChargingSettings {}
