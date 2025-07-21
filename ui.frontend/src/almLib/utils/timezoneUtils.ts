/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/

import { PrimeUser, PrimeTimeZone } from '../models/PrimeModels';

/**
 * Gets the timezone information from user profile using existing PrimeTimeZone structure
 * @param user - The user object containing timezone information
 * @returns PrimeTimeZone object or null if not available
 */
export const getUserTimezoneInfo = (user: PrimeUser | null): PrimeTimeZone | null => {
  console.log('🔍 getUserTimezoneInfo - user:', user);
  console.log('🔍 getUserTimezoneInfo - user?.timeZoneCode:', user?.timeZoneCode);
  console.log('🔍 getUserTimezoneInfo - user?.account?.timeZones:', user?.account?.timeZones);

  if (!user?.timeZoneCode) {
    console.log('❌ No timeZoneCode found in user, trying browser timezone');

    // Fallback to browser timezone
    try {
      const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      console.log('🔍 getUserTimezoneInfo - browserTimezone:', browserTimezone);

      // Get timezone offset
      const offset = new Date().getTimezoneOffset() * -1; // Convert to positive offset
      const offsetHours = Math.floor(offset / 60);
      const offsetMinutes = Math.abs(offset % 60);
      const offsetCode = `UTC${offset >= 0 ? '+' : ''}${offsetHours}:${String(offsetMinutes).padStart(2, '0')}`;

      // Get timezone abbreviation
      const timeZoneAbbr = getTimezoneAbbreviation(browserTimezone);

      // Create a fallback timezone object using browser timezone
      const fallbackTimezone: PrimeTimeZone = {
        id: browserTimezone,
        _transient: null,
        name: browserTimezone, // Use raw timezone ID, let formatTimeZoneDisplay handle formatting
        timeZoneCode: browserTimezone,
        utcOffset: offset,
        utcOffsetCode: `${timeZoneAbbr}: ${offsetCode}`,
        zoneId: browserTimezone,
      };

      console.log('🔍 getUserTimezoneInfo - fallbackTimezone:', fallbackTimezone);
      return fallbackTimezone;
    } catch (error) {
      console.log('❌ Error getting browser timezone:', error);
      return null;
    }
  }

  // Get timezone info from account's timeZones array
  const accountTimeZones = user?.account?.timeZones || [];
  console.log('🔍 getUserTimezoneInfo - accountTimeZones:', accountTimeZones);

  // Find the timezone that matches the user's timeZoneCode
  const timezoneInfo = accountTimeZones.find(tz => tz.timeZoneCode === user.timeZoneCode);

  if (timezoneInfo) {
    console.log('✅ Found timezoneInfo from account:', timezoneInfo);
    return timezoneInfo;
  }

  console.log('❌ No matching timezone found in account timeZones for code:', user.timeZoneCode);
  return null;
};

// --- Formatting functions ---
/**
 * Gets the zone ID suffix (last part after '/')
 * @param zoneId - The timezone ID
 * @returns The zone ID suffix
 */
function getZoneIdSuffix(zoneId: string): string {
  console.log('🔍 getZoneIdSuffix - zoneId:', zoneId);

  // If zoneId contains '/', return last part, else return as is
  if (zoneId.includes('/')) {
    const result = zoneId.split('/').pop() || zoneId;
    console.log('🔍 getZoneIdSuffix - result (with /):', result);
    return result;
  }
  console.log('🔍 getZoneIdSuffix - result (no /):', zoneId);
  return zoneId;
}

/**
 * Gets the main description by removing trailing region in parentheses
 * @param description - The timezone description
 * @returns The main description without region
 */
function getMainDescription(description: string): string {
  console.log('🔍 getMainDescription - description:', description);

  // Remove trailing region in parentheses, if present
  const match = description.match(/^(.+?)\s*\([^)]+\)$/);
  const result = match ? match[1].trim() : description.trim();
  console.log('🔍 getMainDescription - result:', result);
  return result;
}

/**
 * Formats the UTC offset with abbreviations
 * @param offset - The UTC offset string
 * @returns Formatted offset string
 */
function formatOffset(offset: string): string {
  console.log('🔍 formatOffset - offset:', offset);

  // Split on slashes for multiple offsets
  const parts = offset.split('/').map(s => s.trim());
  const formatted = parts.map(part => {
    // Extract offset and abbreviation
    const abbrMatch = part.match(/\((.*?)\)/);
    const abbr = abbrMatch ? abbrMatch[1] : '';
    const utc = part.replace(/\(.*?\)/, '').trim();
    return abbr ? `${abbr}: ${utc}` : utc;
  });
  const result = formatted.join(', ');
  console.log('🔍 formatOffset - result:', result);
  return result;
}

/**
 * Formats timezone display using custom logic
 * @param tz - PrimeTimeZone object
 * @returns Formatted timezone display string
 */
function formatTimeZoneDisplay(tz: PrimeTimeZone): string {
  console.log('🔍 formatTimeZoneDisplay - tz:', tz);

  const desc = tz.name;
  const zoneId = tz.zoneId;
  const formattedOffset = `(${getTimezoneAbbreviation(zoneId)}: ${tz.utcOffsetCode})`;

  console.log('🔍 formatTimeZoneDisplay - desc:', desc);
  console.log('🔍 formatTimeZoneDisplay - zoneId:', zoneId);
  console.log('🔍 formatTimeZoneDisplay - formattedOffset:', formattedOffset);

  // Case 1: description is "aaa Time (bbb)" and zoneId is "ccc/ddd"
  if (desc.match(/^.+\([^)]+\)$/) && zoneId.includes('/')) {
    const result = `${getMainDescription(desc)} - ${getZoneIdSuffix(zoneId)} ${formattedOffset}`;
    console.log('🔍 formatTimeZoneDisplay - Case 1 result:', result);
    return result;
  }
  // Case 2: description is "aaa Time" and zoneId is "ccc/ddd"
  if (desc.match(/Time$/) && zoneId.includes('/')) {
    const result = `${desc} - ${getZoneIdSuffix(zoneId)} ${formattedOffset}`;
    console.log('🔍 formatTimeZoneDisplay - Case 2 result:', result);
    return result;
  }
  // Case 3: description is "aaa Time" and zoneId is "ccc"
  if (desc.match(/Time$/) && !zoneId.includes('/')) {
    const result = `${desc} - ${zoneId} ${formattedOffset}`;
    console.log('🔍 formatTimeZoneDisplay - Case 3 result:', result);
    return result;
  }
  // Case 4: description is "aaa"
  const result = `${desc} ${formattedOffset}`;
  console.log('🔍 formatTimeZoneDisplay - Case 4 result:', result);
  return result;
}

/**
 * Gets timezone abbreviation from timezone code
 * @param timeZoneCode - The timezone code
 * @returns Timezone abbreviation
 */
const getTimezoneAbbreviation = (timeZoneCode: string): string => {
  console.log('🔍 getTimezoneAbbreviation - timeZoneCode:', timeZoneCode);

  try {
    const date = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timeZoneCode,
      timeZoneName: 'short',
    });

    const parts = formatter.formatToParts(date);
    const timeZonePart = parts.find(part => part.type === 'timeZoneName');

    const result = timeZonePart?.value || timeZoneCode.split('/').pop()?.toUpperCase() || 'UTC';
    console.log('🔍 getTimezoneAbbreviation - result:', result);
    return result;
  } catch (error) {
    console.log('❌ getTimezoneAbbreviation - error:', error);
    // Fallback mapping for common timezones
    const timezoneMap: { [key: string]: string } = {
      'America/New_York': 'EST',
      'America/Chicago': 'CST',
      'America/Denver': 'MST',
      'America/Los_Angeles': 'PST',
      'Europe/London': 'GMT',
      'Europe/Paris': 'CET',
      'Asia/Tokyo': 'JST',
      'Asia/Shanghai': 'CST',
      'Australia/Sydney': 'AEST',
      UTC: 'UTC',
    };

    const result =
      timezoneMap[timeZoneCode] || timeZoneCode.split('/').pop()?.toUpperCase() || 'UTC';
    console.log('🔍 getTimezoneAbbreviation - fallback result:', result);
    return result;
  }
};

/**
 * Formats time range with timezone information
 * @param startDate - Start date string
 * @param endDate - End date string
 * @param user - User object containing timezone information
 * @param locale - Locale for date formatting
 * @returns Object with timeRange and timezoneDisplay for proper rendering
 */
export const formatTimeRangeWithTimezone = (
  startDate: string,
  endDate: string,
  user: PrimeUser | null,
  locale: string
): { timeRange: string; timezoneDisplay: string } => {
  console.log('🔍 formatTimeRangeWithTimezone - startDate:', startDate);
  console.log('🔍 formatTimeRangeWithTimezone - endDate:', endDate);
  console.log('🔍 formatTimeRangeWithTimezone - user:', user);
  console.log('🔍 formatTimeRangeWithTimezone - locale:', locale);

  const timezoneInfo = getUserTimezoneInfo(user);

  if (!timezoneInfo) {
    console.log('❌ No timezoneInfo available, using fallback');
    // Fallback to basic formatting without timezone
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);

    const options: Intl.DateTimeFormatOptions = {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    };

    const timeRange = `${startDateObj.toLocaleTimeString(locale, options)} - ${endDateObj.toLocaleTimeString(locale, options)}`;
    console.log('🔍 formatTimeRangeWithTimezone - fallback result:', timeRange);
    return { timeRange, timezoneDisplay: '' };
  }

  // Format with timezone information
  const startDateObj = new Date(startDate);
  const endDateObj = new Date(endDate);

  const options: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  };

  const timeRange = `${startDateObj.toLocaleTimeString(locale, options)} - ${endDateObj.toLocaleTimeString(locale, options)}`;
  const timezoneDisplay = formatTimeZoneDisplay(timezoneInfo);

  console.log('🔍 formatTimeRangeWithTimezone - timeRange:', timeRange);
  console.log('🔍 formatTimeRangeWithTimezone - timezoneDisplay:', timezoneDisplay);
  return { timeRange, timezoneDisplay };
};

/**
 * Gets formatted timezone display string for user
 * @param user - User object containing timezone information
 * @returns Formatted timezone string or empty string if not available
 */
export const getFormattedTimezoneDisplay = (user: PrimeUser | null): string => {
  console.log('🔍 getFormattedTimezoneDisplay - user:', user);

  const timezoneInfo = getUserTimezoneInfo(user);

  if (!timezoneInfo) {
    console.log('❌ No timezoneInfo available for display');
    return '';
  }

  const result = formatTimeZoneDisplay(timezoneInfo);
  console.log('🔍 getFormattedTimezoneDisplay - result:', result);
  return result;
};

/**
 * Formats a single time with timezone information
 * @param date - The date string
 * @param user - The user object
 * @param locale - The locale string
 * @returns Object with time and timezone display
 */
export const formatSingleTimeWithTimezone = (
  date: string,
  user: PrimeUser | null,
  locale: string
): { time: string; timezoneDisplay: string } => {
  console.log('🔍 formatSingleTimeWithTimezone - date:', date);
  console.log('🔍 formatSingleTimeWithTimezone - user:', user);
  console.log('🔍 formatSingleTimeWithTimezone - locale:', locale);

  const timezoneInfo = getUserTimezoneInfo(user);

  if (!timezoneInfo) {
    console.log('❌ No timezoneInfo available, using fallback');
    const dateObj = new Date(date);
    const options: Intl.DateTimeFormatOptions = {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    };
    const time = dateObj.toLocaleTimeString(locale, options);
    console.log('🔍 formatSingleTimeWithTimezone - fallback result:', time);
    return { time, timezoneDisplay: '' };
  }

  const dateObj = new Date(date);
  const options: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  };

  const time = dateObj.toLocaleTimeString(locale, options);
  const timezoneDisplay = formatTimeZoneDisplay(timezoneInfo);

  console.log('🔍 formatSingleTimeWithTimezone - time:', time);
  console.log('🔍 formatSingleTimeWithTimezone - timezoneDisplay:', timezoneDisplay);
  return { time, timezoneDisplay };
};
