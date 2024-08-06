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
import { Item} from "@react-spectrum/tabs";
import React from "react";
import { useState, useMemo} from "react";
import {
  PrimeLearningObject,
  PrimeDiscussionPost,
} from "../../../models/PrimeModels";
import {GetTranslation } from "../../../utils/translationService";
import { useUserContext } from "../../../contextProviders/userContextProvider";
import InfoOutline from "@spectrum-icons/workflow/InfoOutline";
import { Picker} from "@adobe/react-spectrum";
import { PrimeDiscussionItem } from "../PrimeDiscussionItem";
import styles from "./PrimeDiscussionList.module.css";

const PrimeDiscussionList: React.FC<{
  training: PrimeLearningObject;
  discussions: PrimeDiscussionPost[];
  deleteDiscussion: (loId: string, discussionPostId: string) => Promise<void | undefined>;
  getDiscussion: (sort: string) => Promise<void | undefined>;
}> = (props: any) => {
  const {
    training,
    discussions,
    deleteDiscussion,
    getDiscussion,
  } = props;

  const user = useUserContext() || {};

  interface IDiscussionByNameAndID {
    id: string;
    learnerName: string;
    comment: string;
    date: string;
    learnerId: string;
    learnerAvatar: string;
  }

  let [discussionList, setDiscussionList] = useState([] as IDiscussionByNameAndID[]);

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

  const sortHandler = (event: any) => {
    {
      event == "dsc" ? getDiscussion("-dateCreated") : getDiscussion("dateCreated");
    }
  };

  return (
        
        <>
          {discussions.length === 0 ? (
            <div className={styles.noDiscussionContainer}>
              <div 
            //   className={styles.infoDiscussContainer}
              >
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
                  <PrimeDiscussionItem
                    training={training}
                    discussion={item}
                    deleteDiscussion={deleteDiscussion}/>
                ))}
              </div>
            </>
          )}
        </>
  );
};

export default PrimeDiscussionList;
