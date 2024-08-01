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
import { Item, TabList, TabPanels, Tabs } from "@react-spectrum/tabs";
import React from "react";
import { useEffect, useState, useMemo } from "react";
import { useIntl } from "react-intl";
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectResource,
  PrimeNote,
  PrimeLocalizationMetadata,
  PrimeAccount,
  PrimeDiscussionPost,
} from "../../../models/PrimeModels";
import { CONTENT, ENGLISH_LOCALE, PREWORK, TESTOUT } from "../../../utils/constants";
import { convertSecondsToHourAndMinsText, modifyTime } from "../../../utils/dateTime";
import { filterLoReourcesBasedOnResourceType, getDuration } from "../../../utils/hooks";
import { getPreferredLocalizedMetadata, GetTranslation } from "../../../utils/translationService";
import { PrimeModuleList } from "../PrimeModuleList";
import { PrimeNoteList } from "../PrimeNoteList";
import styles from "./PrimeCourseOverview.module.css";
import EmailOutline from "@spectrum-icons/workflow/EmailOutline";
import { DOWNLOAD_ICON_ROUNDED } from "../../../utils/inline_svg";
import { Content, InlineAlert } from "@adobe/react-spectrum";
import { useUserContext } from "../../../contextProviders/userContextProvider";
import { TextArea } from "@adobe/react-spectrum";
import { Form, ButtonGroup, Button } from "@adobe/react-spectrum";
import { relative } from "path";
import InfoOutline from "@spectrum-icons/workflow/InfoOutline";
import DeleteOutline from "@spectrum-icons/workflow/DeleteOutline";
import { Picker, Section } from "@adobe/react-spectrum";
import { sort } from "semver";
import { GetTranslationsReplaced } from "../../../utils/translationService";
import { PrimeDiscussionList } from "../PrimeDiscussionList";
// import {DEFAULT_USER_SVG} from "../../../utils/inline_svg";

const PrimeCourseOverview: React.FC<{
  training: PrimeLearningObject;
  trainingInstance: PrimeLearningObjectInstance;
  // account: PrimeAccount;
  launchPlayerHandler: Function;
  isParentLOEnrolled?: boolean;
  isRootLOEnrolled?: boolean;
  isRootLoPreviewEnabled: boolean;
  isPartOfLP?: boolean;
  isPartOfCertification?: boolean;
  isParentFlexLP?: boolean;
  showDuration?: boolean;
  showNotes: boolean;
  isPreviewEnabled: boolean;
  updateFileSubmissionUrl: Function;
  notes: PrimeNote[];
  lastPlayingLoResourceId: String;
  setTimeBetweenAttemptEnabled: Function;
  timeBetweenAttemptEnabled: boolean;
  updateNote: (
    note: PrimeNote,
    updatedText: string,
    loId: string,
    loResourceId: PrimeLearningObjectResource
  ) => Promise<void | undefined>;
  deleteNote: (noteId: string, loId: string, loResourceId: string) => Promise<void | undefined>;
  downloadNotes: (
    loId: string,
    loInstanceId: string,
    loName: string,
    loInstanceName: string
  ) => Promise<void | undefined>;
  sendNotesOnMail: (loId: string, loInstanceId: string) => Promise<void | undefined>;
  parentHasEnforcedPrerequisites: boolean;
  parentHasSubLoOrderEnforced: boolean;
  isTrainingLocked: boolean;
  updatePlayerLoState: Function;
  childLpId?: string;
  isRootLoCompleted: boolean;
  setEnrollViaModuleClick: Function;
  isPartOfFirstChildTraining?: boolean;
  discussions: PrimeDiscussionPost[];
  deleteDiscussion: (loId: string, discussionPostId: string) => Promise<void | undefined>;
  postDiscussion: (loID: string, body: any) => Promise<void | undefined>;
  getDiscussion: (sort: string) => Promise<void | undefined>;
}> = (props: any) => {
  const {
    training,
    trainingInstance,
    showDuration = true,
    showNotes,
    launchPlayerHandler,
    isPartOfLP = false,
    isPartOfCertification = false,
    isParentLOEnrolled = false,
    isRootLOEnrolled = false,
    isRootLoPreviewEnabled = false,
    isPreviewEnabled = false,
    isParentFlexLP = false,
    parentHasEnforcedPrerequisites = false,
    parentHasSubLoOrderEnforced = false,
    updateFileSubmissionUrl,
    notes,
    updateNote,
    deleteNote,
    downloadNotes,
    sendNotesOnMail,
    lastPlayingLoResourceId,
    setTimeBetweenAttemptEnabled,
    timeBetweenAttemptEnabled,
    isTrainingLocked,
    updatePlayerLoState,
    childLpId = "",
    isRootLoCompleted,
    setEnrollViaModuleClick,
    isPartOfFirstChildTraining = false,
    discussions,
    deleteDiscussion,
    postDiscussion,
    getDiscussion,
  } = props;

  const { locale } = useIntl();
  const user = useUserContext() || {};
  const contentLocale = user?.contentLocale || ENGLISH_LOCALE;
  interface INotesbyModuleName {
    moduleName: string;
    moduleId: string;
    notes: PrimeNote[];
  }
  interface INotesByNamesAndId {
    [key: string]: INotesbyModuleName;
  }

  interface IDiscussionByNameAndID {
    id: string;
    learnerName: string;
    comment: string;
    date: string;
    learnerId: string;
    learnerAvatar: string;
  }

  let moduleResources = filterLoReourcesBasedOnResourceType(trainingInstance, CONTENT);
  const testOutResources = filterLoReourcesBasedOnResourceType(trainingInstance, TESTOUT);

  let preWorkResources = filterLoReourcesBasedOnResourceType(trainingInstance, PREWORK);

  const contentModuleDuration = getDuration(moduleResources, locale);
  const isPartOfParentLO = isPartOfLP || isPartOfCertification;
  const isTrainingDisabled = isTrainingLocked && !isParentFlexLP;

  if (isPartOfParentLO) {
    moduleResources = [...preWorkResources, ...moduleResources];
    preWorkResources = [] as PrimeLearningObjectResource[];
  }

  let [commentText, setCommentText] = useState("");
  let [isDeleteLoading, setIsDeleteLoading] = useState(false);
  let [discussionList, setDiscussionList] = useState([] as IDiscussionByNameAndID[]);
  let [preWorkDuration, setPreWorkDuration] = useState(0);
  const remainingChar = 1000 - commentText.length;

  useEffect(() => {
    if (preWorkResources?.length) {
      setPreWorkDuration(getDuration(preWorkResources, locale));
    }
  }, [locale, preWorkResources]);

  const showNotesTab = showNotes && !isPartOfParentLO;
  const showTestout = testOutResources?.length !== 0;
  const showTabs = (isPartOfParentLO && (showTestout || showNotesTab)) || !isPartOfParentLO;
  const classNames = `${styles.tablist} ${
    isPartOfParentLO ? "" : styles.tablistInsideParentLO
  } ${showTabs ? "" : styles.hide}`;
  const getModuleId = useMemo(() => {
    const getIds = () => {
      let moduleIds: string[] = [];
      moduleResources?.forEach(element => {
        moduleIds.push(element.id);
      });
      return moduleIds;
    };
    return getIds();
  }, [moduleResources]);
  const notesByModuleName = useMemo(() => {
    const filterNotesByModuleName = (notesList: PrimeNote[]) => {
      const notesbyModuleId = notesList.reduce(function (
        accumulator: INotesByNamesAndId,
        note: PrimeNote
      ) {
        const metaData = getPreferredLocalizedMetadata(
          note?.loResource?.localizedMetadata,
          contentLocale
        );
        const moduleId = note?.loResource?.id;
        if (!accumulator[moduleId]) {
          accumulator[moduleId] = {
            notes: [],
            moduleName: metaData.name,
            moduleId: moduleId,
          };
        }
        accumulator[moduleId].notes.push(note);
        return accumulator;
      }, {});
      return Object.keys(notesbyModuleId).map((id: string) => notesbyModuleId[id]);
    };
    return filterNotesByModuleName(notes);
  }, [notes]);

  const discussionsByModuleName = useMemo(() => {
    const filterDiscussionsByModuleName = (discussions: PrimeDiscussionPost[]) => {
      return discussions.map(discussion => {
        return {
          id: discussion.id,
          learnerName: discussion.learner.name,
          comment: discussion.comment,
          date: discussion.dateCreated,
          learnerId: discussion.learner.id,
          learnerAvatar: discussion.learner.avatarUrl,
        };
      });
    };
    setDiscussionList(filterDiscussionsByModuleName(discussions));
  }, [discussions]);

  const postDiscussionHandler = () => {
    const body = {
      data: {
        type: "discussionPost",
        attributes: {
          comment: commentText,
        },
      },
    };
    postDiscussion(training.id, body);
    setCommentText("");
  };

  const sortNotesWithModuleCheck = (notes: INotesbyModuleName[]) => {
    // when module is deleted, notes will be shown at the end
    return notes.sort((note1, note2) => {
      if (!note1.moduleId) {
        return 1;
      }
      if (!note2.moduleId) {
        return -1;
      }
      return 0;
    });
  };

  const sortNotesByModuleResourceIds = useMemo(() => {
    const moduleIds = getModuleId;
    return notesByModuleName.sort(
      (a, b) => moduleIds.indexOf(a.moduleId) - moduleIds.indexOf(b.moduleId)
    );
  }, [notesByModuleName]);
  const memoizedNotesByModuleId = useMemo(() => {
    return notesByModuleName.map((item, index) => {
      if (item.notes) {
        const areMarkersSame = item.notes.every(note => note.marker === item.notes[0].marker);
        if (areMarkersSame) {
          item.notes.reverse();
        } else {
          item.notes.sort((a, b) => parseFloat(a.marker) - parseFloat(b.marker));
        }
      }
      return item;
    });
  }, [notesByModuleName]);
  const handleNotesDownload = () => {
    const trainingMetadata = getPreferredLocalizedMetadata(
      training.localizedMetadata,
      contentLocale
    ) as PrimeLocalizationMetadata;
    const trainingInstanceMetadata = getPreferredLocalizedMetadata(
      trainingInstance.localizedMetadata,
      contentLocale
    ) as PrimeLocalizationMetadata;
    downloadNotes(
      training.id,
      trainingInstance.id,
      trainingMetadata.name,
      trainingInstanceMetadata.name
    );
  };

  const handleNotesMailing = () => {
    sendNotesOnMail(training.id, trainingInstance.id);
  };

  const getTotalDuration = (duration: number) => {
    if (!duration) {
      return ``;
    }
    return <div className={styles.time}>{convertSecondsToHourAndMinsText(duration)}</div>;
  };

  const discussPostDate = (discussion: IDiscussionByNameAndID, contentLocale: string) => {
    return modifyTime(discussion.date, contentLocale);
  };

  const deleteHandler = (discussionId: string) => {
    setIsDeleteLoading(true);
    try {
      deleteDiscussion(training.id, discussionId);
    } catch (error) {
      console.error("Error deleting discussion", error);
    } finally {
      setIsDeleteLoading(false);
    }
  };

  const sortHandler = (event: any) => {
    {
      event == "dsc" ? getDiscussion("-dateCreated") : getDiscussion("dateCreated");
    }
  };

  return (
    <Tabs
      aria-label={GetTranslation("alm.text.moduleList", true)}
      UNSAFE_className={`
        ${isPartOfParentLO && styles.isPartOfParentLO}
          ${isTrainingDisabled && styles.tabsDisabled}`}
    >
      <TabList id="tabList" UNSAFE_className={classNames}>
        <Item key="Modules">
          {isPartOfParentLO
            ? GetTranslation("alm.text.curriculum")
            : GetTranslation("alm.training.modules", true)}
        </Item>
        {showTestout && <Item key="Testout">{GetTranslation("alm.text.testout", true)}</Item>}
        {showNotesTab && <Item key="Notes">{GetTranslation("alm.text.notes")}</Item>}
        {true && <Item key="Discussion">{GetTranslation("alm.text.discussion")}</Item>}
      </TabList>
      <TabPanels UNSAFE_className={styles.tabPanels}>
        <Item key="Modules">
          {preWorkResources?.length > 0 && (
            <>
              <div className={styles.overviewcontainer} data-automationid="preWorkResources">
                <header role="heading" className={styles.header} aria-level={2}>
                  <div className={styles.loResourceType}>
                    {GetTranslation("alm.text.prework", true)}
                  </div>
                  {showDuration && getTotalDuration(preWorkDuration)}
                </header>
              </div>
              <hr className={styles.panelSeperator} />
              <PrimeModuleList
                launchPlayerHandler={launchPlayerHandler}
                loResources={preWorkResources}
                training={training}
                isPartOfLP={isPartOfLP}
                isPartOfCertification={isPartOfCertification}
                trainingInstance={trainingInstance}
                isPreviewEnabled={isPreviewEnabled}
                updateFileSubmissionUrl={updateFileSubmissionUrl}
                isParentLOEnrolled={isParentLOEnrolled}
                isRootLOEnrolled={isRootLOEnrolled}
                isRootLoPreviewEnabled={isRootLoPreviewEnabled}
                isParentFlexLP={isParentFlexLP}
                parentHasEnforcedPrerequisites={parentHasEnforcedPrerequisites}
                parentHasSubLoOrderEnforced={parentHasSubLoOrderEnforced}
                lastPlayingLoResourceId={lastPlayingLoResourceId}
                setTimeBetweenAttemptEnabled={setTimeBetweenAttemptEnabled}
                timeBetweenAttemptEnabled={timeBetweenAttemptEnabled}
                isLocked={isTrainingLocked}
                updatePlayerLoState={updatePlayerLoState}
                childLpId={childLpId}
                isRootLoCompleted={isRootLoCompleted}
                setEnrollViaModuleClick={setEnrollViaModuleClick}
                isPartOfFirstChildTraining={isPartOfFirstChildTraining}
              ></PrimeModuleList>
            </>
          )}

          {moduleResources.length > 0 ? (
            <>
              {showDuration && (
                <>
                  <div className={styles.overviewcontainer} data-automationid="coreContent">
                    <header role="heading" className={styles.header} aria-level={2}>
                      <div className={styles.loResourceType}>
                        {GetTranslation("alm.text.coreContent", true)}
                      </div>
                      {getTotalDuration(contentModuleDuration)}
                    </header>
                  </div>
                  <hr className={styles.panelSeperator} />
                </>
              )}
              <PrimeModuleList
                launchPlayerHandler={launchPlayerHandler}
                loResources={moduleResources}
                training={training}
                isPartOfLP={isPartOfLP}
                isPartOfCertification={isPartOfCertification}
                trainingInstance={trainingInstance}
                isContent={true}
                isPreviewEnabled={isPreviewEnabled}
                updateFileSubmissionUrl={updateFileSubmissionUrl}
                isParentLOEnrolled={isParentLOEnrolled}
                isRootLOEnrolled={isRootLOEnrolled}
                isRootLoPreviewEnabled={isRootLoPreviewEnabled}
                isParentFlexLP={isParentFlexLP}
                parentHasEnforcedPrerequisites={parentHasEnforcedPrerequisites}
                parentHasSubLoOrderEnforced={parentHasSubLoOrderEnforced}
                lastPlayingLoResourceId={lastPlayingLoResourceId}
                setTimeBetweenAttemptEnabled={setTimeBetweenAttemptEnabled}
                timeBetweenAttemptEnabled={timeBetweenAttemptEnabled}
                isLocked={isTrainingLocked}
                updatePlayerLoState={updatePlayerLoState}
                childLpId={childLpId}
                isRootLoCompleted={isRootLoCompleted}
                setEnrollViaModuleClick={setEnrollViaModuleClick}
                isPartOfFirstChildTraining={isPartOfFirstChildTraining}
              ></PrimeModuleList>
            </>
          ) : (
            <InlineAlert variant="neutral" UNSAFE_className={styles.noModulesContainer}>
              <Content UNSAFE_className={styles.noModulesContainerHeader}>
                {GetTranslation("alm.overview.no.modules.header", true)}
              </Content>
              <Content>{GetTranslation("alm.overview.no.modules", true)}</Content>
            </InlineAlert>
          )}
        </Item>
        {showTestout && (
          <Item key="Testout">
            <PrimeModuleList
              launchPlayerHandler={launchPlayerHandler}
              loResources={testOutResources}
              training={training}
              trainingInstance={trainingInstance}
              isPreviewEnabled={isPreviewEnabled}
              updateFileSubmissionUrl={updateFileSubmissionUrl}
              isPartOfLP={isPartOfLP}
              isPartOfCertification={isPartOfCertification}
              isParentLOEnrolled={isParentLOEnrolled}
              isRootLOEnrolled={isRootLOEnrolled}
              isRootLoPreviewEnabled={isRootLoPreviewEnabled}
              isParentFlexLP={isParentFlexLP}
              lastPlayingLoResourceId={lastPlayingLoResourceId}
              parentHasEnforcedPrerequisites={parentHasEnforcedPrerequisites}
              parentHasSubLoOrderEnforced={parentHasSubLoOrderEnforced}
              setTimeBetweenAttemptEnabled={setTimeBetweenAttemptEnabled}
              timeBetweenAttemptEnabled={timeBetweenAttemptEnabled}
              isLocked={isTrainingLocked}
              updatePlayerLoState={updatePlayerLoState}
              childLpId={childLpId}
              isRootLoCompleted={isRootLoCompleted}
              setEnrollViaModuleClick={setEnrollViaModuleClick}
              isPartOfFirstChildTraining={isPartOfFirstChildTraining}
            ></PrimeModuleList>
          </Item>
        )}
        {showNotesTab && (
          <Item key="Notes">
            {Object.keys(notes[0] || {}).length ? (
              <>
                <div className={styles.notesActions}>
                  <p onClick={handleNotesDownload}>
                    <span aria-hidden="true" className={styles.downloadIcon}>
                      {DOWNLOAD_ICON_ROUNDED()}
                    </span>
                    <span>{GetTranslation("alm.text.download", true)}</span>
                  </p>
                  <p onClick={handleNotesMailing}>
                    <span aria-hidden="true" className={styles.mailIcon}>
                      <EmailOutline />
                    </span>
                    <span>{GetTranslation("alm.text.email", true)}</span>
                  </p>
                </div>
                {sortNotesWithModuleCheck(notesByModuleName).map((item: INotesbyModuleName) => (
                  <React.Fragment key={`notes-${item.moduleName}`}>
                    <div
                      className={styles.moduleContainer}
                      data-automationid={`${item.moduleName}`}
                    >
                      <p className={styles.moduleName}>
                        {item.moduleName ? (
                          <>
                            <span
                              dangerouslySetInnerHTML={{
                                __html: GetTranslation("alm.text.moduleName", true),
                              }}
                            />
                          </>
                        ) : (
                          GetTranslation("alm.text.notesWithoutModule", true)
                        )}
                        {item.moduleName}
                      </p>
                    </div>
                    <PrimeNoteList
                      training={training}
                      trainingInstance={trainingInstance}
                      notes={item.notes}
                      updateNote={updateNote}
                      deleteNote={deleteNote}
                      launchPlayerHandler={launchPlayerHandler}
                      isPartOfLP={isPartOfLP}
                      isPartOfCertification={isPartOfCertification}
                      updatePlayerLoState={updatePlayerLoState}
                      childLpId={childLpId}
                    />
                  </React.Fragment>
                ))}
              </>
            ) : (
              <div className={styles.notesNotPresent}>{GetTranslation("alm.text.noNotes")}</div>
            )}
          </Item>
        )}
        
        <Item key="Discussion">
          {
            <>
              <div className={styles.discussionContainer}>
                <Form>
                  <TextArea
                    onChange={setCommentText}
                    label={GetTranslation("alm.text.discussion.textBox.label", true)}
                    width="660px"
                    minLength={10}
                    value={commentText}
                    UNSAFE_className={styles.commentTextArea}
                  />
                  <Button
                    onPress={postDiscussionHandler}
                    type="reset"
                    variant="accent"
                    position="relative"
                    width="10px"
                    left="590px"
                    isDisabled={commentText.length < 10}
                    UNSAFE_className={styles.postButton}
                  >
                    {GetTranslation("alm.text.discussion.post", true)}
                  </Button>
                </Form>
              </div>
              <div className={styles.metaCommentContainer}>
                <span>
                  {GetTranslationsReplaced(
                    "alm.text.discussion.remainingChars",
                    {
                      x: remainingChar,
                    },
                    true
                  )}
                </span>
                <span className={styles.minTextField}>
                  {GetTranslation("alm.text.discussion.minLength", true)}
                </span>
              </div>
            </>
          }
          {/* {discussions.length === 0 ? (
            <div className={styles.noDiscussionContainer}>
              <div className={styles.infoDiscussContainer}>
                <InfoOutline />
              </div>
              <span>{GetTranslation("alm.text.noDiscussion", true)}</span>
            </div>
          ) : (
            <>
              <div className={styles.discussCommentFilter}>
                <span>{GetTranslation("alm.text.dicussion.sortBy", true)}</span>
                <Picker
                  onSelectionChange={(event: any) => {
                    sortHandler(event);
                  }}
                  defaultSelectedKey="asc"
                  width="120px"
                >
                  <Item key="asc">{GetTranslation("alm.text.discussion.sortBy.new", true)}</Item>
                  <Item key="dsc">{GetTranslation("alm.text.discussion.sortBy.old", true)}</Item>
                </Picker>
              </div>

              <div className={styles.discussionList}>
                {discussionList.map((item: IDiscussionByNameAndID, index: number) => (
                  <div className={styles.discussCommentContainer}>
                    <div className={styles.discussCommentHeader}>
                      <img
                        className={styles.discussProfileImage}
                        src={item.learnerAvatar}
                        alt="profile"
                      />
                      <span className={styles.discussLearnerName}>{item.learnerName}</span>
                      <span className={styles.deleteDiscussContainer}>
                        <Button
                          variant="overBackground"
                          type="button"
                          onPress={() => deleteHandler(item.id)}
                          UNSAFE_className={styles.removeItem}
                          isDisabled={isDeleteLoading}
                        >
                          <DeleteOutline></DeleteOutline>
                        </Button>
                      </span>
                    </div>
                    <div className={styles.discussionsCommentBody}>
                      <span>{item.comment}</span>
                    </div>
                    <div className={styles.discussionsCommentTime}>
                      <span>{discussPostDate(item, contentLocale)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )} */}
          <PrimeDiscussionList
              training={training}
              discussions={discussions}
              deleteDiscussion={deleteDiscussion}
              getDiscussion={getDiscussion}
          />
        </Item>
      </TabPanels>
    </Tabs>
  );
};

export default PrimeCourseOverview;
