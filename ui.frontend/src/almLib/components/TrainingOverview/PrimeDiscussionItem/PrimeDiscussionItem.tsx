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
import React from "react";
import { useState} from "react";
import {
  PrimeLearningObject,
} from "../../../models/PrimeModels";
import { ENGLISH_LOCALE} from "../../../utils/constants";
import { modifyTime } from "../../../utils/dateTime";
import { useUserContext } from "../../../contextProviders/userContextProvider";
import { Button } from "@adobe/react-spectrum";
import DeleteOutline from "@spectrum-icons/workflow/DeleteOutline";
import styles from "./PrimeDiscussionItem.module.css";

const PrimeDiscussionList: React.FC<{
  training: PrimeLearningObject;
  discussion: Object;
  deleteDiscussion: (loId: string, discussionPostId: string) => Promise<void | undefined>;
}> = (props: any) => {
  const {
    training,
    discussion,
    deleteDiscussion,
  } = props;

  const user = useUserContext() || {};
  const contentLocale = user?.contentLocale || ENGLISH_LOCALE;

  interface IDiscussionByNameAndID {
    id: string;
    learnerName: string;
    comment: string;
    date: string;
    learnerId: string;
    learnerAvatar: string;
  }

  const [isDeleteLoading, setIsDeleteLoading] = useState(false);

  const discussPostDate = (discussion: IDiscussionByNameAndID, contentLocale: string) => {
    return modifyTime(discussion.date, contentLocale);
  };

  const deleteHandler = async (discussionId: string) => {
    if (isDeleteLoading){
      return;
    }
    setIsDeleteLoading(true);
    try {
      const response = await deleteDiscussion(training.id, discussionId);
      if (response) {
        console.log("Discussion deleted successfully");
      }
    } catch (error) {
      console.error("Error deleting discussion", error);
    } finally {
      setIsDeleteLoading(false);
    }
  };

  return (
        
        <>
                  <div className={styles.discussCommentContainer}>
                    <div className={styles.discussCommentHeader}>
                      <img
                        className={styles.discussProfileImage}
                        src={discussion.learnerAvatar}
                        alt="profile"
                      />
                      <span className={styles.discussLearnerName}>{discussion.learnerName}</span>
                      {isDeleteLoading ? "deleting..." : ""}
                      <span className={styles.deleteDiscussContainer}>
                        <Button
                          variant="overBackground"
                          type="button"
                          onPress={() => deleteHandler(discussion.id)}
                          UNSAFE_className={styles.removeItem}
                          isDisabled={isDeleteLoading}
                        >
                          <DeleteOutline></DeleteOutline>
                        </Button>
                      </span>
                    </div>
                    <div className={styles.discussionsCommentBody}>
                      <span>{discussion.comment}</span>
                    </div>
                    <div className={styles.discussionsCommentTime}>
                      <span>{discussPostDate(discussion, contentLocale)}</span>
                    </div>
                  </div>
        </>
  );
};

export default PrimeDiscussionList;
