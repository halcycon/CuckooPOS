/**
 * Pass – Kitchen pass & food orders module
 *
 * Manages food order routing to the kitchen screen,
 * course management, allergen flags, and order timing.
 */
export const MODULE_ID = 'pass';
export const MODULE_TITLE = 'Pass';
export const MODULE_TAG = 'food';

export type CourseType = 'starter' | 'main' | 'dessert' | 'side';

export interface PassConfig {
  enabled: boolean;
  courses: CourseType[];
  allergenWarnings: boolean;
  printerEnabled: boolean;
}
