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
/* eslint-disable no-script-url */
/* eslint-disable jsx-a11y/anchor-is-valid */
import { Button, Divider, Flex, Heading, Link, View, Text } from "@adobe/react-spectrum";
import { INSTANCE_CARD_WIDTH } from "../../../utils/widgets/common";
import styles from "./PrimeInstanceCardMobile.module.css";
import { ENGLISH_LOCALE, WAITING } from "../../../utils/constants";
import { useIntl } from "react-intl";
import { useUserContext } from "../../../contextProviders/userContextProvider";
import { formatTime, GetFormattedDate } from "../../../utils/dateTime";
import { getFormattedPrice } from "../../../utils/price";
import { useMemo } from "react";
import {
  formatMap,
  getPreferredLocalizedMetadata,
  GetTranslation,
} from "../../../utils/translationService";

const PrimeInstanceCardMobile = (props: any) => {
  const {
    id,
    name,
    format,
    showStartDateAndInstructor,
    showLocation,
    showCompletionDateColumn,
    startDate,
    completionDate,
    enrollByDate,
    location,
    instructorsName,
    selectInstanceHandler,
    locale,
    price,
    enrollment,
    showProgressBar,
    seatLimit,
    seatsAvailable,
    extension,
    extensionClickHandler,
    instanceId,
    hasCrVcModule,
    waitlistPosition,
    instanceLanguage,
  } = props;
  const { formatMessage } = useIntl();

  const user = useUserContext() || {};
  const contentLocale = user?.contentLocale || ENGLISH_LOCALE;

  const selectHandler = () => {
    selectInstanceHandler(id);
  };
  const startDateValue = GetFormattedDate(startDate, locale);
  const startTimeValue = formatTime(startDate, locale);
  const completionDateValue = GetFormattedDate(completionDate, locale);
  const completionTimeValue = formatTime(completionDate, locale);
  const enrollByDateValue = GetFormattedDate(enrollByDate, locale);

  const getInstanceName = () => {
    return (
      <a
        tabIndex={0}
        className={styles.instanceName}
        onClick={selectHandler}
        data-automationid={`component:instance-details-list:::selectInstance:::${name}`}
      >
        {name}
      </a>
    );
  };

  const extensionLocalizedMetadata = useMemo(() => {
    if (!extension) {
      return {} as any;
    }
    return getPreferredLocalizedMetadata(extension.localizedMetadata, contentLocale);
  }, [extension, contentLocale]);

  const fomatLabel = useMemo(() => {
    return format ? GetTranslation(`${formatMap[format]}`, true) : "";
  }, [format]);

  const seatsAvailableText = seatLimit ? (
    <>
      {seatsAvailable > 0 ? (
        <span className={styles.label}>
          <Text UNSAFE_style={{ fontWeight: "bold" }}>
            {formatMessage({
              id: `alm.overviewseatsAvailableMsg`,
            })}
            {": "}
          </Text>
          <span className={styles.value}>{seatsAvailable}</span>
        </span>
      ) : enrollment && enrollment.state === WAITING ? (
        <span>
          {formatMessage({
            id: `alm.overview.waitlist.position`,
          })}
          {waitlistPosition}
        </span>
      ) : (
        <span className={styles.seatNotAvailable}>
          {formatMessage({
            id: `alm.overview.no.seats.available`,
          })}
        </span>
      )}
    </>
  ) : hasCrVcModule ? (
    <>
      <span className={styles.label}>
        {formatMessage({
          id: `alm.overviewseatsAvailableMsg`,
        })}
      </span>
    </>
  ) : (
    ""
  );

  const languageText = instanceLanguage ? (
    <p className={styles.languageInfo}>
      <span className={styles.label}>
        <Text UNSAFE_style={{ fontWeight: "bold" }}>
          {formatMessage({
            id: `alm.text.language`,
          })}
          {": "}
        </Text>
        <span className={styles.value}>{instanceLanguage}</span>
      </span>
    </p>
  ) : null;

  return (
    <View
      borderWidth="thin"
      borderColor="gray-300"
      borderRadius="large"
      padding="size-200"
      // maxWidth="500px"
      width={INSTANCE_CARD_WIDTH}
    >
      <Flex direction={"column"} height={"100%"}>
        <Heading
          level={3}
          marginTop={0}
          marginBottom="size-100"
          UNSAFE_style={{ color: "#1473E6" }}
        >
          {getInstanceName()}
        </Heading>

        <Flex direction="column" gap="size-25">
          <Text>{fomatLabel}</Text>
          {(!enrollment || enrollment?.state === WAITING) && (
            <Flex direction="row">
              <Text>{seatsAvailableText}</Text>
            </Flex>
          )}

          {instanceLanguage && (
            <Flex direction="row">
              <Text>{languageText}</Text>
            </Flex>
          )}

          {!enrollment && enrollByDateValue && (
            <Flex direction="row">
              <Text>
                <span style={{ fontWeight: "bold" }}>
                  {formatMessage({
                    id: "alm.instance.enrolBy.label",
                    defaultMessage: "Enroll by",
                  })}
                  {": "}
                </span>
                {enrollByDateValue}
              </Text>
            </Flex>
          )}
          {showStartDateAndInstructor && instructorsName.length > 0 && (
            <Flex direction="row">
              <Text>
                <span style={{ fontWeight: "bold" }}>
                  {formatMessage({
                    id: "alm.instance.instructors",
                    defaultMessage: "Instructors",
                  })}
                  {": "}
                </span>
                {instructorsName[0]}
                {instructorsName.length > 1 && (
                  <>
                    <span>, </span>
                    <span style={{ textDecoration: "underline" }}>
                      +{instructorsName.length - 1}
                    </span>
                  </>
                )}
              </Text>
            </Flex>
          )}
        </Flex>
        <Flex direction="column" gap="size-100" marginTop="size-200">
          <Divider size="S" />
          {showStartDateAndInstructor && startDateValue && (
            <>
              <Flex direction="row" justifyContent="space-between" alignItems="center">
                <Text>
                  <span>
                    {formatMessage({
                      id: "alm.instance.start.date",
                      defaultMessage: "Starts On",
                    })}
                  </span>
                </Text>
                <Text>
                  <span style={{ fontWeight: "bold" }}>
                    {startDateValue} {`(${startTimeValue})`}
                  </span>
                </Text>
              </Flex>
              <Divider size="S" />
            </>
          )}

          {showCompletionDateColumn && completionDateValue && (
            <>
              <Flex direction="row" justifyContent="space-between" alignItems="center">
                <Text>
                  <span>
                    {formatMessage({
                      id: "alm.instance.completeBy.label",
                      defaultMessage: "Complete By",
                    })}
                  </span>
                </Text>
                <Text>
                  <span style={{ fontWeight: "bold" }}>
                    {completionDateValue} {`(${completionTimeValue})`}
                  </span>
                </Text>
              </Flex>
              <Divider size="S" />
            </>
          )}

          {showLocation && location.length > 0 && (
            <>
              <Flex direction="row" justifyContent="space-between" alignItems="center">
                <Text>
                  <span>
                    {formatMessage({
                      id: "alm.instance.location",
                      defaultMessage: "Location(s)",
                    })}
                  </span>
                </Text>
                <Text>
                  <span>
                    <span style={{ fontWeight: "bold" }}>{location[0]}</span>
                    {location.length > 1 && (
                      <span style={{ textDecoration: "underline" }}>
                        +{location.length - 1} more
                      </span>
                    )}
                  </span>
                </Text>
              </Flex>
              <Divider size="S" />
            </>
          )}

          {price && (
            <>
              <Flex direction="row" justifyContent="space-between" alignItems="center">
                <Text>
                  <span>
                    {formatMessage({
                      id: "alm.instance.price",
                      defaultMessage: "Price",
                    })}
                  </span>
                </Text>
                <Text>
                  <span>{getFormattedPrice(price)}</span>
                </Text>
              </Flex>
              <Divider size="S" />
            </>
          )}
        </Flex>

        <Flex
          direction="row"
          gap="size-100"
          marginTop="size-300"
          justifyContent={"space-between"}
          alignItems={"self-end"}
          flex="1"
        >
          <Button
            variant="accent"
            style="outline"
            width="50%"
            UNSAFE_style={{ borderRadius: "50px" }}
            UNSAFE_className={`almButton secondary ${styles.buttonLabel}`}
            data-automationid={`component:instance-details-list:::selectInstance:::${name}`}
            onPress={selectHandler}
          >
            {formatMessage({
              id: "alm.instance.select",
              defaultMessage: "Select",
            })}
          </Button>
          {extension && (
            <Link
              UNSAFE_className={styles.extensionLabel}
              onPress={event => extensionClickHandler(instanceId, event)}
            >
              {extensionLocalizedMetadata?.label}
            </Link>
          )}
        </Flex>
      </Flex>
    </View>
  );
};

export default PrimeInstanceCardMobile;
