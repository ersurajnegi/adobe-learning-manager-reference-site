import {Content, Heading, Provider, defaultTheme ,Text, Footer, Divider, Flex  } from "@adobe/react-spectrum";
import { Dialog, DialogContainer } from "@react-spectrum/dialog";
import { useEffect, useState } from "react";
import styles from  "./PrimeAnnouncement.module.css"
import { modifyTimeDDMMYY } from "../../../utils/dateTime";
import { useIntl } from "react-intl";
import {Image} from '@adobe/react-spectrum'
import { useNotifications } from "../../../hooks";
import { PrimeAdminAnnouncement, PrimeAnnouncement, PrimeLocalizationContentdata, PrimeUserNotification } from "../../../models";
import { ALMLoader } from "../../Common/ALMLoader";
import { getALMConfig, getAccessToken } from "../../../utils/global";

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


const PrimeAnnouncementContainer= (props:any)=>{
  const {announcements , fetchAnnouncements , isLoading}= useNotifications() as any;

  const { locale } = useIntl();
  const notif = props.notifications as PrimeUserNotification
  const ann = notif?.announcement as PrimeAnnouncement
  const id = notif?.modelIds[0]
  const description = ann.description
  const contentType = ann.contentType
  const contentUrl = ann.contentUrl
  const sentDate = ann.sentDate
  const contentId= ann.contentId
  const assetId = notif?.modelIds[0]
  const assetType = notif?.modelTypes[0];
  const config = getALMConfig();
  
  const token = getAccessToken();
  console.log(config)

  //const iframeSrc=`https://learningmanagerstage1.adobe.com/app/videoplayer?videoId=6330572613112&context=formal&asset_id=14083&asset_type=announcement&csrf_token=be36b719a22e4b539e9cbb795e7e5538`
  const iframeSrc = `${config.almBaseURL }/app/videoplayer?videoId=${contentId}&context=formal&asset_id=${assetId}&asset_type=${assetType}&csrf_token=${token}`;
  
  const [isOpen, setOpen] = useState(true);
  const clickHandler = ()=>{
    setOpen(false);
    props?.setAnnouncementOpen(false);
    
  }
  const videoHtml = 
                      (contentType==="VIDEO" && 
                      !isLoading && 
                      announcements && 
                      announcements.contentMetaData && 
                      announcements.contentMetaData[0].contentSources ) ?
                      <iframe
                        className={styles.primePostVideoIframe}
                        src={iframeSrc}
                        allow="autoplay"
                        frameBorder="0"
                        loading="lazy"
                        title="primePostVideo"
                      ></iframe>

                      : <ALMLoader/>



  useEffect(()=>{
    fetchAnnouncements(id);  
  },[])
  
    return (
      <Provider theme={defaultTheme} >
        <DialogContainer isDismissable  full onDismiss={() => clickHandler()} {...props} >
          {isOpen &&
            <Dialog>
              <Heading>
                {description}
              </Heading>
              <Divider/>
            <Content>
              <Text>
              </Text>
              <Flex justifyContent="center">
              <Image src={contentUrl}  objectFit={true}  />
              { contentType==="VIDEO"&& videoHtml}
              </Flex>
            </Content>
            
              <Footer>
              Sent On {modifyTimeDDMMYY(sentDate, locale)}
                
              </Footer>
            </Dialog>
          }
        </DialogContainer>
      </Provider>
    );

}

export default PrimeAnnouncementContainer;
